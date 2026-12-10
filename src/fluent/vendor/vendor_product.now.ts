import {
    Table,
    StringColumn,
    DecimalColumn,
    IntegerColumn,
    ReferenceColumn,
} from '@servicenow/sdk/core'

/**
 * VENDOR PRODUCT TABLE
 * Dynamic menu / product catalog items owned by each vendor for POS & Products management.
 */
export const x_2327324_konnect_vendor_product = Table({
    name: 'x_2327324_konnect_vendor_product',
    label: 'KonnectFest Vendor Product',
    display: 'name',
    autoNumber: {
        prefix: 'PRD',
        number: 100000,
        numberOfDigits: 7,
    },
    schema: {
        number: StringColumn({
            label: 'Number',
            maxLength: 40,
            default: 'javascript:global.getNextObjNumberPadded();',
        }),
        name: StringColumn({ label: 'Product Name', maxLength: 120, mandatory: true }),
        vendor: ReferenceColumn({
            label: 'Vendor',
            referenceTable: 'x_2327324_konnect_vendor',
            mandatory: true,
        }),
        event: ReferenceColumn({
            label: 'Event',
            referenceTable: 'x_2327324_konnect_event',
            mandatory: true,
        }),
        category: StringColumn({
            label: 'Category',
            maxLength: 40,
            choices: {
                snacks: 'Snacks',
                beverages: 'Beverages',
                meals: 'Meals',
                merchandise: 'Merchandise',
                games: 'Games',
                services: 'Services',
                other: 'Other',
            },
            default: 'snacks',
        }),
        price: DecimalColumn({ label: 'Price (INR)', scale: 2, mandatory: true }),
        image_url: StringColumn({ label: 'Image URL', maxLength: 500 }),
        description: StringColumn({ label: 'Description', maxLength: 255 }),
        status: StringColumn({
            label: 'Status',
            maxLength: 20,
            choices: {
                active: 'Active',
                inactive: 'Inactive',
            },
            default: 'active',
        }),
        sort_order: IntegerColumn({ label: 'Sort Order', default: 100 }),
    },
})
