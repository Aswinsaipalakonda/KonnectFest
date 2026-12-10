import { Table, StringColumn, Record, Acl } from '@servicenow/sdk/core'
import { roleOrganizerAdmin } from './roles.now'

/**
 * Import Set Staging Table for Organizer CSV Vendor Upload (System Import Sets > Load Data).
 */
export const x_2327324_konnect_vendor_imp = Table({
    name: 'x_2327324_konnect_vendor_imp',
    label: 'KonnectFest Vendor Import Row',
    extends: 'sys_import_set_row',
    schema: {
        u_name: StringColumn({ label: 'Vendor / Brand Name', maxLength: 100, mandatory: true }),
        u_email: StringColumn({ label: 'Vendor Email', maxLength: 100 }),
        u_stall_number: StringColumn({ label: 'Assigned Stall Number', maxLength: 50 }),
        u_category: StringColumn({ label: 'Category', maxLength: 40 }),
        u_event: StringColumn({ label: 'Event Name', maxLength: 100, mandatory: true }),
        u_status: StringColumn({ label: 'Status', maxLength: 30 }),
        u_upi_id: StringColumn({ label: 'Payout UPI ID', maxLength: 100 }),
        u_bank_account: StringColumn({ label: 'Bank Account Number', maxLength: 50 }),
        u_bank_ifsc: StringColumn({ label: 'Bank IFSC Code', maxLength: 20 }),
        u_menu_catalog_json: StringColumn({ label: 'POS Menu Catalog (JSON)', maxLength: 8000 }),
    },
})

export const aclOrganizerVendorImpCreate = Acl({
    $id: Now.ID['acl_org_ven_imp_create'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_imp',
    operation: 'create',
    roles: [roleOrganizerAdmin],
    description: 'Allow Organizer/Admin to upload vendor CSV import rows',
})

export const aclOrganizerVendorImpRead = Acl({
    $id: Now.ID['acl_org_ven_imp_read'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_imp',
    operation: 'read',
    roles: [roleOrganizerAdmin],
    description: 'Allow Organizer/Admin to read vendor CSV import rows',
})

/**
 * Transform Map: x_2327324_konnect_vendor_imp -> x_2327324_konnect_vendor
 * Validates mandatory fields, resolves Event by name, sets defaults,
 * and coalesces on vendor name to prevent duplicate vendor rows.
 */
export const tmVendorImport = Record({
    $id: Now.ID['tm_vendor_csv'],
    table: 'sys_transform_map',
    data: {
        name: 'KonnectFest Vendor CSV Import',
        source_table: 'x_2327324_konnect_vendor_imp',
        target_table: 'x_2327324_konnect_vendor',
        active: true,
        run_business_rules: true,
        enforce_mandatory_fields: 'Only Mapped Fields',
        order: 100,
        run_script: true,
        script: `(function transformRow(source, target, map, log, isUpdate) {
  var name = (source.u_name + '').trim();
  var email = (source.u_email + '').trim().toLowerCase();
  var eventName = (source.u_event + '').trim();

  if (!name || !eventName) {
    ignore = true;
    error_message = 'u_name and u_event are mandatory.';
    return;
  }

  if (email && (email.indexOf('@') === -1 || email.indexOf('.') === -1)) {
    ignore = true;
    error_message = 'Invalid email format: ' + email;
    return;
  }

  var evGr = new GlideRecord('x_2327324_konnect_event');
  evGr.addQuery('name', eventName);
  evGr.query();
  if (!evGr.next()) {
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
  if (email) {
    target.setValue('email', email);
  }
  target.setValue('stall_number', (source.u_stall_number + '').trim());
  target.setValue('category', (source.u_category + '').trim() || 'food_beverage');
  target.setValue('event', evGr.getUniqueValue());
  target.setValue('status', (source.u_status + '').trim() || 'active');
  target.setValue('upi_id', (source.u_upi_id + '').trim());
  target.setValue('bank_account', (source.u_bank_account + '').trim());
  target.setValue('bank_ifsc', (source.u_bank_ifsc + '').trim());
  var menuJson = (source.u_menu_catalog_json + '').trim();
  if (menuJson) {
    target.setValue('menu_catalog_json', menuJson);
  }
  if (!isUpdate) {
    target.setValue('email_status', 'pending');
  }
})(source, target, map, log, action === 'update');`,
    },
})

export const teVendorNameCoalesce = Record({
    $id: Now.ID['te_ven_name'],
    table: 'sys_transform_entry',
    data: {
        map: tmVendorImport,
        source_table: 'x_2327324_konnect_vendor_imp',
        source_field: 'u_name',
        target_table: 'x_2327324_konnect_vendor',
        target_field: 'name',
        coalesce: true,
        coalesce_case_sensitive: false,
    },
})

export const teVendorEventField = Record({
    $id: Now.ID['te_ven_event'],
    table: 'sys_transform_entry',
    data: {
        map: tmVendorImport,
        source_table: 'x_2327324_konnect_vendor_imp',
        source_field: 'u_event',
        target_table: 'x_2327324_konnect_vendor',
        target_field: 'event',
        coalesce: false,
        choice_action: 'ignore',
        reference_value_field: 'name',
    },
})
