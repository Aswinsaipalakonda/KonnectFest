var KonnectFestVendorService = Class.create();
KonnectFestVendorService.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    // =========================================================================
    // GLIDEAJAX ENTRYPOINTS (for UI Builder / Client Scripts)
    // =========================================================================

    ajaxGetVendorContext: function () {
        return JSON.stringify(this.getVendorContext(this.getParameter('sysparm_vendor_sys_id')));
    },

    ajaxGetDashboardMetrics: function () {
        return JSON.stringify(this.getDashboardMetrics(
            this.getParameter('sysparm_event_sys_id'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxGetProducts: function () {
        return JSON.stringify(this.getProducts(
            this.getParameter('sysparm_event_sys_id'),
            this.getParameter('sysparm_category'),
            this.getParameter('sysparm_search'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxSaveProduct: function () {
        var payload = {};
        try {
            payload = JSON.parse(this.getParameter('sysparm_payload') || '{}');
        } catch (e) {
            return JSON.stringify({ success: false, message: 'Invalid JSON payload.' });
        }
        return JSON.stringify(this.saveProduct(payload, this.getParameter('sysparm_vendor_sys_id')));
    },

    ajaxToggleProductStatus: function () {
        return JSON.stringify(this.toggleProductStatus(
            this.getParameter('sysparm_product_sys_id'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxDeleteProduct: function () {
        return JSON.stringify(this.deleteProduct(
            this.getParameter('sysparm_product_sys_id'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxCreatePosOrderAndQR: function () {
        var lineItems = [];
        try {
            lineItems = JSON.parse(this.getParameter('sysparm_line_items') || '[]');
        } catch (e) {
            return JSON.stringify({ success: false, message: 'Invalid line items JSON.' });
        }
        return JSON.stringify(this.createPosOrderAndQR(
            this.getParameter('sysparm_event_sys_id'),
            lineItems,
            this.getParameter('sysparm_custom_description'),
            parseFloat(this.getParameter('sysparm_custom_amount') || '0'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxGetTransactionStatus: function () {
        return JSON.stringify(this.getTransactionStatus(
            this.getParameter('sysparm_tx_sys_id'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxCancelPendingTransaction: function () {
        return JSON.stringify(this.cancelPendingTransaction(
            this.getParameter('sysparm_tx_sys_id'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxGetTransactions: function () {
        return JSON.stringify(this.getTransactions(
            this.getParameter('sysparm_event_sys_id'),
            this.getParameter('sysparm_date_range'),
            this.getParameter('sysparm_status'),
            this.getParameter('sysparm_search'),
            parseInt(this.getParameter('sysparm_page') || '1', 10),
            parseInt(this.getParameter('sysparm_page_size') || '10', 10),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxGetTransactionDetail: function () {
        return JSON.stringify(this.getTransactionDetail(
            this.getParameter('sysparm_tx_sys_id'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxGetSalesSummary: function () {
        return JSON.stringify(this.getSalesSummary(
            this.getParameter('sysparm_event_sys_id'),
            this.getParameter('sysparm_date_range'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    ajaxGetSettlementOverview: function () {
        return JSON.stringify(this.getSettlementOverview(
            this.getParameter('sysparm_event_sys_id'),
            this.getParameter('sysparm_vendor_sys_id')
        ));
    },

    // =========================================================================
    // SERVER-SIDE BUSINESS LOGIC
    // =========================================================================

    _isOrganizerOrAdmin: function () {
        return gs.hasRole('x_2327324_konnect.organizer_admin') || gs.hasRole('admin');
    },

    _resolveVendorRecord: function (requestedVendorSysId) {
        var userId = gs.getUserID();
        var venGr = new GlideRecord('x_2327324_konnect_vendor');

        if (requestedVendorSysId && this._isOrganizerOrAdmin()) {
            if (venGr.get(requestedVendorSysId)) return venGr;
            return null;
        }

        venGr.addQuery('assigned_user', userId);
        venGr.addQuery('status', 'active');
        venGr.orderByDesc('sys_created_on');
        venGr.query();
        if (venGr.next()) return venGr;

        if (this._isOrganizerOrAdmin()) {
            var fallback = new GlideRecord('x_2327324_konnect_vendor');
            fallback.addQuery('status', 'active');
            fallback.orderByDesc('sys_created_on');
            fallback.query();
            if (fallback.next()) return fallback;
        }

        return null;
    },

    _formatHourLabel: function (hour24) {
        if (hour24 === 12) return '12 PM';
        if (hour24 > 12) return (hour24 - 12) + ' PM';
        return hour24 + ' AM';
    },

    getVendorContext: function (requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) {
            return { success: false, message: 'No active vendor stall assigned to your user account.' };
        }

        var vendorSysId = venGr.getUniqueValue();
        var assignedEventId = venGr.getValue('event') || '';
        var events = [];

        var evGr = new GlideRecord('x_2327324_konnect_event');
        if (assignedEventId) {
            evGr.addQuery('sys_id', assignedEventId);
        }
        evGr.orderByDesc('sys_created_on');
        evGr.query();
        while (evGr.next()) {
            events.push({
                sys_id: evGr.getUniqueValue(),
                number: evGr.getValue('number') || '',
                name: evGr.getValue('name') || '',
                state: evGr.getValue('state') || ''
            });
        }

        var expiry = parseInt(gs.getProperty('x_2327324_konnect.qr_expiry_seconds', '60') || '60', 10);
        return {
            success: true,
            vendor: {
                sys_id: vendorSysId,
                number: venGr.getValue('number') || '',
                name: venGr.getValue('name') || '',
                stall_number: venGr.getValue('stall_number') || '',
                category: venGr.getDisplayValue('category') || '',
                status: venGr.getValue('status') || '',
                event_sys_id: assignedEventId,
                upi_id: venGr.getValue('upi_id') || ''
            },
            events: events,
            qrExpirySeconds: expiry > 0 ? expiry : 60
        };
    },

    getDashboardMetrics: function (eventSysId, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) {
            return { success: false, message: 'No active vendor stall assigned to your account.' };
        }

        var vendorSysId = venGr.getUniqueValue();
        var targetEventId = eventSysId || venGr.getValue('event') || '';

        var totalSales = 0;
        var txCount = 0;
        var itemsSold = 0;
        var hourlyBuckets = {
            '10 AM': 0, '11 AM': 0, '12 PM': 0, '1 PM': 0,
            '2 PM': 0, '3 PM': 0, '4 PM': 0, '5 PM': 0,
            '6 PM': 0, '7 PM': 0, '8 PM': 0
        };

        var todayDate = new GlideDateTime().getLocalDate().getValue();
        var recentTransactions = [];

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        txGr.addQuery('vendor', vendorSysId);
        if (targetEventId) txGr.addQuery('event', targetEventId);
        txGr.orderByDesc('sys_created_on');
        txGr.query();

        while (txGr.next()) {
            var st = txGr.getValue('status') || '';
            var amt = parseFloat(txGr.getValue('amount') || '0');
            var createdOn = txGr.getValue('sys_created_on') || '';
            var itemsJson = txGr.getValue('order_items_json') || '';

            if (st === 'success') {
                totalSales += amt;
                txCount++;

                if (itemsJson) {
                    try {
                        var parsed = JSON.parse(itemsJson);
                        if (Array.isArray(parsed)) {
                            for (var i = 0; i < parsed.length; i++) {
                                itemsSold += parseInt(parsed[i].qty || '1', 10) || 1;
                            }
                        }
                    } catch (e) {}
                } else {
                    itemsSold += 1;
                }

                var gdt = new GlideDateTime(createdOn);
                if (gdt.getLocalDate().getValue() === todayDate) {
                    var timeStr = gdt.getLocalTime().getValue();
                    var hr = parseInt(timeStr.substring(0, 2), 10);
                    var label = this._formatHourLabel(hr);
                    if (hourlyBuckets.hasOwnProperty(label)) {
                        hourlyBuckets[label] += amt;
                    }
                }
            }

            if (recentTransactions.length < 10) {
                recentTransactions.push({
                    sys_id: txGr.getUniqueValue(),
                    number: txGr.getValue('number') || '',
                    transaction_id: txGr.getValue('transaction_id') || '',
                    participant_name: txGr.getDisplayValue('participant') || '-',
                    item_description: txGr.getValue('item_description') || '',
                    amount: amt,
                    status: st,
                    created_on: createdOn
                });
            }
        }

        var avgOrderValue = txCount > 0 ? Math.round((totalSales / txCount) * 100) / 100 : 0;

        var settlementStatus = 'No Sales Yet';
        var setGr = new GlideRecord('x_2327324_konnect_settlement');
        setGr.addQuery('vendor', vendorSysId);
        if (targetEventId) setGr.addQuery('event', targetEventId);
        setGr.orderByDesc('sys_created_on');
        setGr.query();
        if (setGr.next()) {
            settlementStatus = setGr.getDisplayValue('status') || setGr.getValue('status') || 'Pending';
        } else if (txCount > 0) {
            settlementStatus = 'Pending';
        }

        var hourlySales = [];
        for (var k in hourlyBuckets) {
            if (hourlyBuckets.hasOwnProperty(k)) {
                hourlySales.push({ hour: k, amount: hourlyBuckets[k] });
            }
        }

        return {
            success: true,
            kpis: {
                totalSales: totalSales,
                txCount: txCount,
                itemsSold: itemsSold,
                avgOrderValue: avgOrderValue,
                settlementStatus: settlementStatus
            },
            hourlySales: hourlySales,
            recentTransactions: recentTransactions
        };
    },

    getProducts: function (eventSysId, category, search, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) {
            return { success: false, message: 'No active vendor stall assigned to your account.' };
        }
        var vendorSysId = venGr.getUniqueValue();
        var targetEventId = eventSysId || venGr.getValue('event') || '';

        var prdGr = new GlideRecord('x_2327324_konnect_vendor_product');
        prdGr.addQuery('vendor', vendorSysId);
        if (targetEventId) prdGr.addQuery('event', targetEventId);
        if (category && category !== 'all') prdGr.addQuery('category', category);
        if (search) prdGr.addQuery('name', 'CONTAINS', search);
        prdGr.orderBy('sort_order');
        prdGr.orderBy('name');
        prdGr.query();

        var products = [];
        while (prdGr.next()) {
            products.push({
                sys_id: prdGr.getUniqueValue(),
                number: prdGr.getValue('number') || '',
                name: prdGr.getValue('name') || '',
                category: prdGr.getValue('category') || 'other',
                category_label: prdGr.getDisplayValue('category') || 'Other',
                price: parseFloat(prdGr.getValue('price') || '0'),
                image_url: prdGr.getValue('image_url') || '',
                description: prdGr.getValue('description') || '',
                status: prdGr.getValue('status') || 'active',
                sort_order: parseInt(prdGr.getValue('sort_order') || '100', 10)
            });
        }

        return { success: true, products: products };
    },

    saveProduct: function (payload, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) {
            return { success: false, message: 'No active vendor stall assigned to your account.' };
        }
        var vendorSysId = venGr.getUniqueValue();
        var targetEventId = (payload && payload.event_sys_id) || venGr.getValue('event') || '';

        var name = (payload && payload.name ? String(payload.name) : '').trim();
        var price = parseFloat(payload && payload.price ? payload.price : '0');
        if (!name || isNaN(price) || price <= 0) {
            return { success: false, message: 'Valid product name and positive price are required.' };
        }

        var prdGr = new GlideRecord('x_2327324_konnect_vendor_product');
        var isUpdate = false;
        if (payload && payload.sys_id) {
            if (!prdGr.get(payload.sys_id) || prdGr.getValue('vendor') !== vendorSysId) {
                return { success: false, message: 'Product not found or access denied.' };
            }
            isUpdate = true;
        } else {
            prdGr.initialize();
            prdGr.setValue('vendor', vendorSysId);
            if (targetEventId) prdGr.setValue('event', targetEventId);
        }

        prdGr.setValue('name', name);
        prdGr.setValue('category', payload.category || 'snacks');
        prdGr.setValue('price', price);
        prdGr.setValue('image_url', payload.image_url || '');
        prdGr.setValue('description', payload.description || '');
        prdGr.setValue('status', payload.status || 'active');
        if (payload.sort_order) prdGr.setValue('sort_order', parseInt(payload.sort_order, 10));

        var sysId = isUpdate ? prdGr.update() : prdGr.insert();
        return {
            success: true,
            sys_id: sysId,
            message: isUpdate ? 'Product updated.' : 'Product created.'
        };
    },

    toggleProductStatus: function (productSysId, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) return { success: false, message: 'Vendor not found.' };

        var prdGr = new GlideRecord('x_2327324_konnect_vendor_product');
        if (!productSysId || !prdGr.get(productSysId) || prdGr.getValue('vendor') !== venGr.getUniqueValue()) {
            return { success: false, message: 'Product not found or access denied.' };
        }

        var nextStatus = prdGr.getValue('status') === 'active' ? 'inactive' : 'active';
        prdGr.setValue('status', nextStatus);
        prdGr.update();
        return { success: true, status: nextStatus };
    },

    deleteProduct: function (productSysId, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) return { success: false, message: 'Vendor not found.' };

        var prdGr = new GlideRecord('x_2327324_konnect_vendor_product');
        if (!productSysId || !prdGr.get(productSysId) || prdGr.getValue('vendor') !== venGr.getUniqueValue()) {
            return { success: false, message: 'Product not found or access denied.' };
        }

        prdGr.deleteRecord();
        return { success: true, message: 'Product deleted.' };
    },

    createPosOrderAndQR: function (eventSysId, lineItems, customDescription, customAmount, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) {
            return { success: false, message: 'No active vendor stall assigned to your user.' };
        }
        var vendorSysId = venGr.getUniqueValue();
        var targetEventId = eventSysId || venGr.getValue('event') || '';

        var evGr = new GlideRecord('x_2327324_konnect_event');
        if (!targetEventId || !evGr.get(targetEventId)) {
            return { success: false, message: 'Selected event not found.' };
        }
        if (evGr.getValue('state') !== 'active') {
            return { success: false, message: 'Event is currently "' + evGr.getValue('state') + '". Purchases require an Active event.' };
        }

        var computedTotal = 0;
        var resolvedItems = [];
        var descParts = [];

        if (Array.isArray(lineItems) && lineItems.length > 0) {
            for (var i = 0; i < lineItems.length; i++) {
                var item = lineItems[i];
                var qty = parseInt(item.qty || '1', 10);
                if (qty <= 0) continue;

                if (item.product_sys_id) {
                    var prdGr = new GlideRecord('x_2327324_konnect_vendor_product');
                    if (!prdGr.get(item.product_sys_id)) {
                        return { success: false, message: 'Product not found: ' + item.product_sys_id };
                    }
                    if (prdGr.getValue('vendor') !== vendorSysId) {
                        return { success: false, message: 'Product does not belong to your stall.' };
                    }
                    if (prdGr.getValue('status') !== 'active') {
                        return { success: false, message: 'Product "' + prdGr.getValue('name') + '" is inactive.' };
                    }
                    var unitPrice = parseFloat(prdGr.getValue('price') || '0');
                    var pName = prdGr.getValue('name') || 'Item';
                    computedTotal += unitPrice * qty;
                    resolvedItems.push({
                        product_sys_id: prdGr.getUniqueValue(),
                        name: pName,
                        qty: qty,
                        price: unitPrice,
                        line_total: unitPrice * qty
                    });
                    descParts.push(pName + ' (' + qty + ')');
                }
            }
        } else if (customAmount && customAmount > 0) {
            computedTotal = customAmount;
            var label = (customDescription || 'Festival Purchase').trim();
            resolvedItems.push({ name: label, qty: 1, price: customAmount, line_total: customAmount });
            descParts.push(label);
        }

        if (computedTotal <= 0) {
            return { success: false, message: 'Order total must be greater than zero.' };
        }

        var ttlSeconds = parseInt(gs.getProperty('x_2327324_konnect.qr_expiry_seconds', '60') || '60', 10);
        if (isNaN(ttlSeconds) || ttlSeconds <= 0) ttlSeconds = 60;

        var nowMs = new GlideDateTime().getNumericValue();
        var qrToken = 'KF_QR_' + Math.random().toString(36).substring(2, 12) + '_' + nowMs;
        var txnId = 'TXN-' + nowMs;

        var expGdt = new GlideDateTime();
        expGdt.addSeconds(ttlSeconds);

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        txGr.initialize();
        txGr.setValue('transaction_id', txnId);
        txGr.setValue('event', targetEventId);
        txGr.setValue('vendor', vendorSysId);
        txGr.setValue('item_description', descParts.join(', ').substring(0, 200));
        txGr.setValue('order_items_json', JSON.stringify(resolvedItems));
        txGr.setValue('amount', computedTotal);
        txGr.setValue('qr_token', qrToken);
        txGr.setValue('qr_expires_at', expGdt.getValue());
        txGr.setValue('status', 'pending');
        var txSysId = txGr.insert();

        var baseUrl = gs.getProperty('glide.servlet.uri') || '';
        if (baseUrl && baseUrl.charAt(baseUrl.length - 1) !== '/') baseUrl += '/';
        var confirmUrl = baseUrl + 'x_2327324_konnect_participant_portal.do?qr_token=' + encodeURIComponent(qrToken);

        return {
            success: true,
            transactionSysId: txSysId,
            transactionId: txnId,
            qrToken: qrToken,
            confirmUrl: confirmUrl,
            amount: computedTotal,
            itemDescription: descParts.join(', '),
            expiresAt: expGdt.getValue(),
            expirySeconds: ttlSeconds
        };
    },

    getTransactionStatus: function (txSysId, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) return { success: false, message: 'Vendor not found.' };

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        if (!txSysId || !txGr.get(txSysId) || txGr.getValue('vendor') !== venGr.getUniqueValue()) {
            return { success: false, message: 'Transaction not found or access denied.' };
        }

        var st = txGr.getValue('status') || '';
        var expStr = txGr.getValue('qr_expires_at') || '';
        if (st === 'pending' && expStr) {
            var expGdt = new GlideDateTime(expStr);
            if (new GlideDateTime().after(expGdt)) {
                txGr.setValue('status', 'expired');
                txGr.setValue('rejection_reason', 'QR token expired before participant confirmation');
                txGr.update();
                st = 'expired';
            }
        }

        return {
            success: true,
            sys_id: txGr.getUniqueValue(),
            transaction_id: txGr.getValue('transaction_id') || '',
            status: st,
            amount: parseFloat(txGr.getValue('amount') || '0'),
            participant_name: txGr.getDisplayValue('participant') || '-',
            rejection_reason: txGr.getValue('rejection_reason') || '',
            confirmed_at: txGr.getValue('confirmed_at') || ''
        };
    },

    cancelPendingTransaction: function (txSysId, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) return { success: false, message: 'Vendor not found.' };

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        if (!txSysId || !txGr.get(txSysId) || txGr.getValue('vendor') !== venGr.getUniqueValue()) {
            return { success: false, message: 'Transaction not found or access denied.' };
        }

        if (txGr.getValue('status') !== 'pending') {
            return { success: false, message: 'Only pending transactions can be cancelled.' };
        }

        txGr.setValue('status', 'cancelled');
        txGr.setValue('rejection_reason', 'Cancelled by vendor before participant confirmation');
        txGr.update();
        return { success: true, status: 'cancelled' };
    },

    getTransactions: function (eventSysId, dateRange, statusFilter, search, page, pageSize, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) return { success: false, message: 'Vendor not found.' };

        var vendorSysId = venGr.getUniqueValue();
        var targetEventId = eventSysId || venGr.getValue('event') || '';
        var pg = page > 0 ? page : 1;
        var size = pageSize > 0 ? pageSize : 10;

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        txGr.addQuery('vendor', vendorSysId);
        if (targetEventId) txGr.addQuery('event', targetEventId);
        if (statusFilter && statusFilter !== 'all') txGr.addQuery('status', statusFilter);

        if (dateRange === 'today') {
            txGr.addEncodedQuery('sys_created_onONToday@javascript:gs.beginningOfToday()@javascript:gs.endOfToday()');
        } else if (dateRange === 'last_7_days') {
            txGr.addEncodedQuery('sys_created_onONLast 7 days@javascript:gs.beginningOfLast7Days()@javascript:gs.endOfToday()');
        }

        txGr.orderByDesc('sys_created_on');
        txGr.query();

        var allRows = [];
        var q = search ? String(search).toLowerCase() : '';
        while (txGr.next()) {
            var txnId = txGr.getValue('transaction_id') || '';
            var num = txGr.getValue('number') || '';
            var pName = txGr.getDisplayValue('participant') || '-';
            var desc = txGr.getValue('item_description') || '';

            if (q) {
                var hay = (txnId + ' ' + num + ' ' + pName + ' ' + desc).toLowerCase();
                if (hay.indexOf(q) === -1) continue;
            }

            allRows.push({
                sys_id: txGr.getUniqueValue(),
                number: num,
                transaction_id: txnId,
                participant_name: pName,
                item_description: desc,
                amount: parseFloat(txGr.getValue('amount') || '0'),
                status: txGr.getValue('status') || '',
                created_on: txGr.getValue('sys_created_on') || '',
                confirmed_at: txGr.getValue('confirmed_at') || ''
            });
        }

        var total = allRows.length;
        var start = (pg - 1) * size;
        var items = allRows.slice(start, start + size);

        return {
            success: true,
            total: total,
            page: pg,
            pageSize: size,
            transactions: items
        };
    },

    getTransactionDetail: function (txSysId, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) return { success: false, message: 'Vendor not found.' };

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        if (!txSysId || !txGr.get(txSysId) || txGr.getValue('vendor') !== venGr.getUniqueValue()) {
            return { success: false, message: 'Transaction not found or access denied.' };
        }

        var lineItems = [];
        try {
            lineItems = JSON.parse(txGr.getValue('order_items_json') || '[]');
        } catch (e) {}

        var couponId = '';
        var cpnGr = new GlideRecord('x_2327324_konnect_digital_coupon');
        cpnGr.addQuery('purchase_transaction', txSysId);
        cpnGr.query();
        if (cpnGr.next()) {
            couponId = cpnGr.getValue('coupon_id') || '';
        }

        var ledgerNumber = '';
        var ledgerStatus = '';
        var vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger');
        vlGr.addQuery('purchase_transaction', txSysId);
        vlGr.query();
        if (vlGr.next()) {
            ledgerNumber = vlGr.getValue('number') || '';
            ledgerStatus = vlGr.getDisplayValue('status') || vlGr.getValue('status') || '';
        }

        return {
            success: true,
            transaction: {
                sys_id: txGr.getUniqueValue(),
                number: txGr.getValue('number') || '',
                transaction_id: txGr.getValue('transaction_id') || '',
                participant_name: txGr.getDisplayValue('participant') || '-',
                item_description: txGr.getValue('item_description') || '',
                line_items: lineItems,
                amount: parseFloat(txGr.getValue('amount') || '0'),
                status: txGr.getValue('status') || '',
                rejection_reason: txGr.getValue('rejection_reason') || '',
                created_on: txGr.getValue('sys_created_on') || '',
                confirmed_at: txGr.getValue('confirmed_at') || '',
                coupon_id: couponId,
                vendor_ledger_number: ledgerNumber,
                vendor_ledger_status: ledgerStatus
            }
        };
    },

    getSalesSummary: function (eventSysId, dateRange, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) return { success: false, message: 'Vendor not found.' };

        var vendorSysId = venGr.getUniqueValue();
        var targetEventId = eventSysId || venGr.getValue('event') || '';

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        txGr.addQuery('vendor', vendorSysId);
        if (targetEventId) txGr.addQuery('event', targetEventId);
        if (dateRange === 'today') {
            txGr.addEncodedQuery('sys_created_onONToday@javascript:gs.beginningOfToday()@javascript:gs.endOfToday()');
        } else if (dateRange === 'last_7_days') {
            txGr.addEncodedQuery('sys_created_onONLast 7 days@javascript:gs.beginningOfLast7Days()@javascript:gs.endOfToday()');
        }
        txGr.query();

        var grossRevenue = 0;
        var successCount = 0;
        var failedCount = 0;
        var itemMap = {};
        var hourlyMap = {};

        while (txGr.next()) {
            var st = txGr.getValue('status') || '';
            var amt = parseFloat(txGr.getValue('amount') || '0');
            if (st === 'success') {
                successCount++;
                grossRevenue += amt;

                var gdt = new GlideDateTime(txGr.getValue('sys_created_on'));
                var hr = parseInt(gdt.getLocalTime().getValue().substring(0, 2), 10);
                var hrLabel = this._formatHourLabel(hr);
                hourlyMap[hrLabel] = (hourlyMap[hrLabel] || 0) + amt;

                var itemsJson = txGr.getValue('order_items_json') || '';
                if (itemsJson) {
                    try {
                        var parsed = JSON.parse(itemsJson);
                        for (var i = 0; i < parsed.length; i++) {
                            var it = parsed[i];
                            var name = it.name || 'Item';
                            var q = parseInt(it.qty || '1', 10) || 1;
                            var lt = parseFloat(it.line_total || (parseFloat(it.price || '0') * q));
                            if (!itemMap[name]) itemMap[name] = { name: name, qty: 0, sales: 0 };
                            itemMap[name].qty += q;
                            itemMap[name].sales += lt;
                        }
                    } catch (e) {}
                }
            } else if (st === 'expired' || st === 'rejected' || st === 'cancelled') {
                failedCount++;
            }
        }

        var topProducts = [];
        for (var p in itemMap) {
            if (itemMap.hasOwnProperty(p)) topProducts.push(itemMap[p]);
        }
        topProducts.sort(function (a, b) { return b.sales - a.sales; });

        var hourlyDemand = [];
        for (var h in hourlyMap) {
            if (hourlyMap.hasOwnProperty(h)) hourlyDemand.push({ hour: h, amount: hourlyMap[h] });
        }

        var totalTerminal = successCount + failedCount;
        var successRate = totalTerminal > 0 ? Math.round((successCount / totalTerminal) * 1000) / 10 : 0;

        return {
            success: true,
            summary: {
                grossRevenue: grossRevenue,
                successCount: successCount,
                failedCount: failedCount,
                successRate: successRate
            },
            topProducts: topProducts.slice(0, 10),
            hourlyDemand: hourlyDemand
        };
    },

    getSettlementOverview: function (eventSysId, requestedVendorSysId) {
        var venGr = this._resolveVendorRecord(requestedVendorSysId);
        if (!venGr) return { success: false, message: 'Vendor not found.' };

        var vendorSysId = venGr.getUniqueValue();
        var targetEventId = eventSysId || venGr.getValue('event') || '';

        var grossCredits = 0;
        var unsettledAmount = 0;
        var inBatchAmount = 0;
        var settledAmount = 0;
        var ledgerEntries = [];

        var vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger');
        vlGr.addQuery('vendor', vendorSysId);
        if (targetEventId) vlGr.addQuery('event', targetEventId);
        vlGr.orderByDesc('sys_created_on');
        vlGr.query();

        while (vlGr.next()) {
            var amt = parseFloat(vlGr.getValue('credit_amount') || '0');
            var st = vlGr.getValue('status') || '';
            grossCredits += amt;
            if (st === 'unsettled') unsettledAmount += amt;
            else if (st === 'in_settlement_batch') inBatchAmount += amt;
            else if (st === 'settled') settledAmount += amt;

            if (ledgerEntries.length < 50) {
                ledgerEntries.push({
                    sys_id: vlGr.getUniqueValue(),
                    number: vlGr.getValue('number') || '',
                    purchase_tx: vlGr.getDisplayValue('purchase_transaction') || '',
                    credit_amount: amt,
                    status: st,
                    status_label: vlGr.getDisplayValue('status') || st,
                    settlement_batch: vlGr.getValue('settlement_batch') || '',
                    created_on: vlGr.getValue('sys_created_on') || ''
                });
            }
        }

        var settlementBatches = [];
        var setGr = new GlideRecord('x_2327324_konnect_settlement');
        setGr.addQuery('vendor', vendorSysId);
        if (targetEventId) setGr.addQuery('event', targetEventId);
        setGr.orderByDesc('sys_created_on');
        setGr.query();

        while (setGr.next()) {
            settlementBatches.push({
                sys_id: setGr.getUniqueValue(),
                number: setGr.getValue('number') || '',
                batch_id: setGr.getValue('batch_id') || '',
                total_credit_amount: parseFloat(setGr.getValue('total_credit_amount') || '0'),
                adjustments_amount: parseFloat(setGr.getValue('adjustments_amount') || '0'),
                net_payable_amount: parseFloat(setGr.getValue('net_payable_amount') || '0'),
                status: setGr.getValue('status') || '',
                status_label: setGr.getDisplayValue('status') || '',
                payout_reference: setGr.getValue('payout_reference') || '',
                payout_date: setGr.getValue('payout_date') || ''
            });
        }

        return {
            success: true,
            balances: {
                grossCredits: grossCredits,
                unsettledAmount: unsettledAmount,
                inBatchAmount: inBatchAmount,
                settledAmount: settledAmount
            },
            settlementBatches: settlementBatches,
            ledgerEntries: ledgerEntries,
            payoutProfile: {
                vendor_name: venGr.getValue('name') || '',
                stall_number: venGr.getValue('stall_number') || '',
                upi_id: venGr.getValue('upi_id') || '',
                status: venGr.getValue('status') || ''
            }
        };
    },

    type: 'KonnectFestVendorService'
});
