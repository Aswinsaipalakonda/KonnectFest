api.controller = function($scope) {
  var c = this;
  c.tab = 'register';
  c.step = 1;
  c.busy = false;
  c.errorMsg = '';
  c.successMsg = '';
  c.selectedEvent = null;
  c.form = { eventSysId: '', name: '', email: '', phone: '', college: '', idCode: '', amount: '' };
  c.proof = { utr: '' };
  c.regResult = null;
  c.statusQuery = { regNumber: '', email: '' };
  c.statusResult = null;

  c.onEventChange = function() {
    c.selectedEvent = null;
    if (!c.form.eventSysId || !$scope.data.events) return;
    for (var i = 0; i < $scope.data.events.length; i++) {
      if ($scope.data.events[i].sys_id === c.form.eventSysId) {
        c.selectedEvent = $scope.data.events[i];
        c.form.amount = Number(c.selectedEvent.registration_fee || 300);
        break;
      }
    }
  };

  c.submitRegistration = function() {
    c.errorMsg = '';
    c.successMsg = '';
    c.busy = true;
    c.server.get({
      action: 'submit_registration',
      eventSysId: c.form.eventSysId,
      name: c.form.name,
      email: c.form.email,
      phone: c.form.phone,
      college: c.form.college,
      idCode: c.form.idCode,
      amount: c.form.amount
    }).then(function(resp) {
      c.busy = false;
      var res = resp.data && resp.data.result;
      if (!res || !res.success) {
        c.errorMsg = (res && res.message) || 'Registration failed.';
        return;
      }
      c.regResult = res;
      c.regResult.qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent(res.upiUri);
      c.step = 2;
    }, function() {
      c.busy = false;
      c.errorMsg = 'Unable to reach ServiceNow server. Please retry.';
    });
  };

  c.submitProof = function() {
    c.errorMsg = '';
    var fileEl = document.getElementById('kfProofFile');
    var file = fileEl && fileEl.files && fileEl.files[0];
    if (!file) {
      c.errorMsg = 'Payment screenshot is mandatory. Please select an image file.';
      return;
    }
    c.busy = true;

    var sendProof = function(b64, fileName, fileType) {
      c.server.get({
        action: 'submit_proof',
        paymentSysId: c.regResult.paymentSysId,
        registrationSysId: c.regResult.registrationSysId,
        utr: c.proof.utr,
        fileName: fileName || '',
        fileType: fileType || '',
        fileBase64: b64 || ''
      }).then(function(resp) {
        c.busy = false;
        var res = resp.data && resp.data.result;
        if (!res || !res.success) {
          c.errorMsg = (res && res.message) || 'Failed to submit payment proof.';
          return;
        }
        c.step = 3;
      }, function() {
        c.busy = false;
        c.errorMsg = 'Network error while submitting proof.';
      });
    };

    if (file) {
      var reader = new FileReader();
      reader.onload = function(e) {
        var raw = (e.target && e.target.result) || '';
        var b64 = raw.indexOf(',') > -1 ? raw.split(',')[1] : raw;
        sendProof(b64, file.name, file.type);
      };
      reader.readAsDataURL(file);
    } else {
      sendProof('', '', '');
    }
  };

  c.checkStatus = function() {
    c.errorMsg = '';
    c.statusResult = null;
    c.busy = true;
    c.server.get({
      action: 'check_status',
      regNumber: c.statusQuery.regNumber,
      email: c.statusQuery.email
    }).then(function(resp) {
      c.busy = false;
      var res = resp.data && resp.data.result;
      if (!res || !res.success) {
        c.errorMsg = (res && res.message) || 'Registration not found.';
        return;
      }
      c.statusResult = res;
    }, function() {
      c.busy = false;
      c.errorMsg = 'Unable to check status right now.';
    });
  };

  c.reset = function() {
    c.step = 1;
    c.errorMsg = '';
    c.successMsg = '';
    c.regResult = null;
    c.proof = { utr: '' };
    c.form = { eventSysId: '', name: '', email: '', phone: '', college: '', idCode: '', amount: '' };
    c.selectedEvent = null;
  };
};
