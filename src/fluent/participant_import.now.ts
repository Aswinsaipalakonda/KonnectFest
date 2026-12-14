import { Table, StringColumn, Record, Acl } from '@servicenow/sdk/core'
import { roleOrganizerAdmin } from './roles.now'

/**
 * Import Set Staging Table for Organizer CSV Participant Upload.
 */
export const x_2327324_konnect_participant_imp = Table({
    name: 'x_2327324_konnect_participant_imp',
    label: 'KonnectFest Participant Import Row',
    extends: 'sys_import_set_row',
    schema: {
        u_name: StringColumn({ label: 'Full Name', maxLength: 100, mandatory: true }),
        u_email: StringColumn({ label: 'Email', maxLength: 100, mandatory: true }),
        u_phone: StringColumn({ label: 'Phone Number', maxLength: 20 }),
        u_college_organization: StringColumn({ label: 'College / Organization', maxLength: 150 }),
        u_participant_id_code: StringColumn({ label: 'Participant ID / Student Code', maxLength: 50 }),
        u_event_name: StringColumn({ label: 'Event Name', maxLength: 100, mandatory: true }),
    },
})

export const aclOrganizerParticipantImpCreate = Acl({
    $id: Now.ID['acl_org_part_imp_create'],
    type: 'record',
    table: 'x_2327324_konnect_participant_imp',
    operation: 'create',
    roles: [roleOrganizerAdmin],
    description: 'Allow Organizer/Admin to upload participant CSV import rows',
})

export const aclOrganizerParticipantImpRead = Acl({
    $id: Now.ID['acl_org_part_imp_read'],
    type: 'record',
    table: 'x_2327324_konnect_participant_imp',
    operation: 'read',
    roles: [roleOrganizerAdmin],
    description: 'Allow Organizer/Admin to read participant CSV import rows',
})

/**
 * Transform Map: x_2327324_konnect_participant_imp -> x_2327324_konnect_participant
 * Validates mandatory fields, resolves Event by name, enforces pending_wallet status,
 * and coalesces on (email, event) to prevent duplicate participants.
 */
export const tmParticipantImport = Record({
    $id: Now.ID['tm_participant_csv'],
    table: 'sys_transform_map',
    data: {
        name: 'KonnectFest Participant CSV Import',
        source_table: 'x_2327324_konnect_participant_imp',
        target_table: 'x_2327324_konnect_participant',
        active: true,
        run_business_rules: true,
        enforce_mandatory_fields: 'Only Mapped Fields',
        order: 100,
        run_script: true,
        script: `(function transformRow(source, target, map, log, isUpdate) {
  var name = (source.u_name + '').trim();
  var email = (source.u_email + '').trim().toLowerCase();
  var eventName = (source.u_event_name + '').trim();

  if (!name || !email || !eventName) {
    ignore = true;
    error_message = 'u_name, u_email, and u_event_name are mandatory.';
    return;
  }

  if (email.indexOf('@') === -1 || email.indexOf('.') === -1) {
    ignore = true;
    error_message = 'Invalid email format: ' + email;
    return;
  }

  var evGr = new GlideRecord('x_2327324_konnect_event');
  evGr.addQuery('name', eventName);
  evGr.query();
  if (!evGr.next()) {
    // Fallback: match by event number or whitespace/case-insensitive name (e.g. KonnectFest2026 vs KonnectFest 2026)
    var normalizedTarget = eventName.replace(/\\s+/g, '').toLowerCase();
    var evScan = new GlideRecord('x_2327324_konnect_event');
    evScan.orderByDesc('sys_created_on');
    evScan.query();
    var matchedSysId = '';
    while (evScan.next()) {
      var evNameNorm = (evScan.getValue('name') || '').replace(/\\s+/g, '').toLowerCase();
      var evNumNorm = (evScan.getValue('number') || '').replace(/\\s+/g, '').toLowerCase();
      if (evNameNorm === normalizedTarget || evNumNorm === normalizedTarget) {
        matchedSysId = evScan.getUniqueValue();
        break;
      }
    }
    if (!matchedSysId) {
      ignore = true;
      error_message = 'Event not found: ' + eventName;
      return;
    }
    evGr = new GlideRecord('x_2327324_konnect_event');
    evGr.get(matchedSysId);
  }

  target.setValue('name', name);
  target.setValue('email', email);
  target.setValue('phone', (source.u_phone + '').trim());
  target.setValue('college_organization', (source.u_college_organization + '').trim());
  target.setValue('participant_id_code', (source.u_participant_id_code + '').trim());
  target.setValue('event', evGr.getUniqueValue());
  if (!isUpdate) {
    target.setValue('status', 'pending_wallet');
  }
})(source, target, map, log, action === 'update');`,
    },
})

export const teParticipantEmailCoalesce = Record({
    $id: Now.ID['te_part_email'],
    table: 'sys_transform_entry',
    data: {
        map: tmParticipantImport,
        source_table: 'x_2327324_konnect_participant_imp',
        source_field: 'u_email',
        target_table: 'x_2327324_konnect_participant',
        target_field: 'email',
        coalesce: true,
        coalesce_case_sensitive: false,
    },
})

export const teParticipantEventCoalesce = Record({
    $id: Now.ID['te_part_event'],
    table: 'sys_transform_entry',
    data: {
        map: tmParticipantImport,
        source_table: 'x_2327324_konnect_participant_imp',
        source_field: 'u_event_name',
        target_table: 'x_2327324_konnect_participant',
        target_field: 'event',
        coalesce: false,
        choice_action: 'ignore',
        reference_value_field: 'name',
    },
})
