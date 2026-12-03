(function() {
  data.events = [];
  var evGr = new GlideRecord('x_2327324_konnect_event');
  evGr.addQuery('state', 'IN', 'registration_open,active');
  evGr.orderBy('start_date');
  evGr.query();
  while (evGr.next()) {
    data.events.push({
      sys_id: evGr.getUniqueValue(),
      number: evGr.getValue('number') || '',
      name: evGr.getValue('name') || '',
      start_date: evGr.getDisplayValue('start_date') || '',
      end_date: evGr.getDisplayValue('end_date') || '',
      registration_fee: parseFloat(evGr.getValue('registration_fee') || '300'),
      upi_id: evGr.getValue('upi_id') || '',
      upi_payee_name: evGr.getValue('upi_payee_name') || 'KonnectFest'
    });
  }

  if (!input || !input.action) return;

  if (input.action === 'submit_registration') {
    var eventId = (input.eventSysId || '').trim();
    var name = (input.name || '').trim();
    var email = (input.email || '').trim().toLowerCase();
    var phone = (input.phone || '').trim();
    var college = (input.college || '').trim();
    var idCode = (input.idCode || '').trim();
    var amount = parseFloat(input.amount || '0');

    if (!eventId || !name || !email || !phone) {
      data.result = { success: false, message: 'Event, Full Name, Email, and Phone are required.' };
      return;
    }

    var ev = new GlideRecord('x_2327324_konnect_event');
    if (!ev.get(eventId) || (ev.getValue('state') !== 'registration_open' && ev.getValue('state') !== 'active')) {
      data.result = { success: false, message: 'Selected event is not open for registration.' };
      return;
    }

    var minFee = parseFloat(ev.getValue('registration_fee') || '0');
    if (isNaN(amount) || amount < minFee || amount <= 0) {
      data.result = { success: false, message: 'Initial wallet amount must be at least ₹' + minFee.toFixed(2) + '.' };
      return;
    }

    var dupPart = new GlideRecord('x_2327324_konnect_participant');
    dupPart.addQuery('event', eventId);
    dupPart.addQuery('email', email);
    dupPart.query();
    if (dupPart.hasNext()) {
      data.result = { success: false, message: 'This email is already registered for ' + ev.getValue('name') + '.' };
      return;
    }

    var partGr = new GlideRecord('x_2327324_konnect_participant');
    partGr.initialize();
    partGr.setValue('name', name);
    partGr.setValue('email', email);
    partGr.setValue('phone', phone);
    partGr.setValue('college_organization', college);
    partGr.setValue('participant_id_code', idCode);
    partGr.setValue('event', eventId);
    partGr.setValue('status', 'pending_verification');
    var partId = partGr.insert();

    var regGr = new GlideRecord('x_2327324_konnect_registration');
    regGr.initialize();
    regGr.setValue('participant', partId);
    regGr.setValue('event', eventId);
    regGr.setValue('requested_initial_amount', amount);
    regGr.setValue('status', 'pending_verification');
    var regId = regGr.insert();

    var payGr = new GlideRecord('x_2327324_konnect_payment');
    payGr.initialize();
    payGr.setValue('type', 'initial_registration');
    payGr.setValue('participant', partId);
    payGr.setValue('event', eventId);
    payGr.setValue('requested_amount', amount);
    payGr.setValue('status', 'submitted');
    payGr.setValue('wallet_credit_status', 'pending');
    var payId = payGr.insert();

    var pReload = new GlideRecord('x_2327324_konnect_payment');
    pReload.get(payId);
    var rReload = new GlideRecord('x_2327324_konnect_registration');
    rReload.get(regId);
    var parReload = new GlideRecord('x_2327324_konnect_participant');
    parReload.get(partId);

    var payNum = pReload.getValue('number') || payId;
    var upiId = ev.getValue('upi_id') || '';
    var payee = ev.getValue('upi_payee_name') || 'KonnectFest';
    var upiUri = 'upi://pay?pa=' + encodeURIComponent(upiId) + '&pn=' + encodeURIComponent(payee) + '&am=' + amount.toFixed(2) + '&cu=INR&tn=' + encodeURIComponent(payNum);

    data.result = {
      success: true,
      participantSysId: partId,
      participantNumber: parReload.getValue('number') || partId,
      registrationSysId: regId,
      registrationNumber: rReload.getValue('number') || regId,
      paymentSysId: payId,
      paymentNumber: payNum,
      amount: amount.toFixed(2),
      upiId: upiId,
      upiPayeeName: payee,
      upiUri: upiUri
    };
    return;
  }

  if (input.action === 'submit_proof') {
    var payId2 = (input.paymentSysId || '').trim();
    var regId2 = (input.registrationSysId || '').trim();
    var utr = (input.utr || '').trim();

    if (!payId2 || !utr || utr.length < 6) {
      data.result = { success: false, message: 'A valid Bank UTR / Transaction Reference is required.' };
      return;
    }

    if (!input.fileBase64 || !input.fileName) {
      data.result = { success: false, message: 'Payment screenshot upload is mandatory.' };
      return;
    }

    var dupUtr = new GlideRecord('x_2327324_konnect_payment');
    dupUtr.addQuery('utr_reference', utr);
    dupUtr.addQuery('status', 'verified');
    dupUtr.query();
    if (dupUtr.hasNext()) {
      data.result = { success: false, message: 'Duplicate UTR detected: this reference has already been verified.' };
      return;
    }

    var payUpd = new GlideRecord('x_2327324_konnect_payment');
    if (!payUpd.get(payId2)) {
      data.result = { success: false, message: 'Payment record not found.' };
      return;
    }

    var att = new GlideSysAttachment();
    var attId = att.writeBase64(payUpd, input.fileName, input.fileType || 'image/png', input.fileBase64);
    if (attId) payUpd.setValue('proof_attachment_sys_id', attId);

    payUpd.setValue('utr_reference', utr);
    payUpd.setValue('status', 'payment_proof_received');
    payUpd.update();

    if (regId2) {
      var regUpd = new GlideRecord('x_2327324_konnect_registration');
      if (regUpd.get(regId2)) {
        regUpd.setValue('payment_reference', utr);
        regUpd.update();
      }
    }

    data.result = { success: true, message: 'Payment proof submitted for Financer verification.' };
    return;
  }

  if (input.action === 'check_status') {
    var regNum = (input.regNumber || '').trim();
    var qEmail = (input.email || '').trim().toLowerCase();
    var rGr = new GlideRecord('x_2327324_konnect_registration');
    rGr.addQuery('number', regNum);
    rGr.addQuery('participant.email', qEmail);
    rGr.query();
    if (!rGr.next()) {
      data.result = { success: false, message: 'No matching registration found for that number and email.' };
      return;
    }

    var pGr = new GlideRecord('x_2327324_konnect_payment');
    pGr.addQuery('participant', rGr.getValue('participant'));
    pGr.addQuery('event', rGr.getValue('event'));
    pGr.orderByDesc('sys_created_on');
    pGr.query();
    var payStatus = 'pending';
    var payUtr = '';
    var rejReason = '';
    if (pGr.next()) {
      payStatus = pGr.getDisplayValue('status');
      payUtr = pGr.getValue('utr_reference') || '';
      rejReason = pGr.getValue('rejection_reason') || '';
    }

    data.result = {
      success: true,
      registrationNumber: rGr.getValue('number'),
      eventName: rGr.getDisplayValue('event'),
      participantName: rGr.getDisplayValue('participant'),
      participantNumber: rGr.participant.number.toString(),
      registrationStatus: rGr.getDisplayValue('status'),
      paymentStatus: payStatus,
      utr: payUtr,
      rejectionReason: rejReason
    };
  }
})();
