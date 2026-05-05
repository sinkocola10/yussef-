export const en = {
    sidebar: {
        dashboard: "Dashboard",
        transaction: "Transaction",
        transfer: "Transfer",
        trading: "Trading",
        credit: "Credit",
        appointment: "Appointment",
        saving: "Saving",
        settings: "Settings",
        getHelp: "Get Help",
        support: "Support",
        logOut: "Log out",
    },
    header: {
        search: "Search...",
        profile: "Profile",
    },
    dashboard: {
        title: "Dashboard",
    },
    appointment: {
        title: 'Book an Appointment',
        subtitle: 'Schedule a visit with our advisors',
        form: {
            service: 'Service Type',
            branch: 'Branch Location',
            date: 'Select Date',
            time: 'Select Time',
            submit: 'Confirm Appointment'
        },
        services: {
            general: 'General Inquiry',
            credit: 'Credit & Loans',
            saving: 'Saving & Investment',
            account: 'Account Management'
        },
        list: {
            upcoming: 'Upcoming Appointments',
            past: 'Past Appointments',
            no_upcoming: 'No upcoming appointments scheduled.',
            cancel: 'Cancel',
            cancel_confirm: 'Cancel this appointment?',
            cancel_modal_title: 'Cancel appointment?',
            cancel_modal_description: 'Are you sure you want to cancel this appointment? You can book a new one anytime.',
            cancel_modal_keep: 'Keep appointment',
            cancel_modal_confirm: 'Yes, cancel',
            cancel_modal_confirming: 'Cancelling…',
            status: {
                confirmed: 'Confirmed',
                pending: 'Pending',
                completed: 'Completed',
                cancelled: 'Cancelled'
            }
        },
        booked_success: 'Appointment booked successfully.',
        loading_services: 'Loading options...'
    },
    credit: {
        title: "Loans & Credit",
        subtitle: "Apply for a loan that fits your needs",
        myApplications: "My Applications",
        newApplication: "New Application",
        step1: "1. Select Loan Type",
        step2: "2. Loan Details",
        step3: "3. Upload Documents",
        step4: "4. Review & Submit",
        loanTypes: {
            CREDEX: "Credex (Consumer Loan)",
            TAKSIT: "Taksit Loan",
            ETUDES: "Student Loan",
            AUTO_NEUF: "New Car Loan",
            AUTO_OCCASION: "Used Car Loan",
            MELKI: "Real Estate Loan",
            BINAA: "Construction Loan",
            ARDHI: "Land Loan",
            PREMIER_LOGEMENT: "First Home Loan",
            DARI_FI_BLEDI: "Diaspora Loan (Dari Fi Bledi)"
        },
        employmentType: "Employment Type",
        monthlyIncome: "Net Monthly Income (TND)",
        amountRequested: "Loan Amount (TND)",
        durationMonths: "Duration (Months)",
        vehicleFiscalPower: "Vehicle Fiscal Power (CV)",
        vehicleValue: "Vehicle Value (TND)",
        propertyValue: "Property Value (TND)",
        purpose: "Purpose / Description",
        next: "Next",
        back: "Back",
        submit: "Submit Application",
        status: {
            PENDING: "Pending",
            UNDER_REVIEW: "Under Review",
            APPROVED: "Approved",
            REJECTED: "Rejected"
        },
        simulator: {
            title: "Loan Simulator",
            monthlyPayment: "Estimated Monthly Payment",
            interestRate: "Indicative Interest Rate",
            note: "Disclaimer: This simulation is for illustrative purposes only."
        },
        documents: {
            title: "Required Documents",
            upload: "Upload",
            delete: "Delete",
            types: {
                 CIN: "ID Card (CIN)",
                 PAY_STUB: "Pay Stubs",
                 PAY_STUB_MONTH_1: "Pay Stub (Last Month)",
                 PAY_STUB_MONTH_2: "Pay Stub (2 Months Ago)",
                 PAY_STUB_MONTH_3: "Pay Stub (3 Months Ago)",
                 WORK_CERTIFICATE_TITULARISATION: "Work Certificate (Titularisation)",
                 PENSION_CERTIFICATE: "Pension Certificate (CNSS/CNRPS)",
                 PATENTE: "Patente",
                 INCOME_DECLARATION_Y1: "Income Declaration (Year 1)",
                 INCOME_DECLARATION_Y2: "Income Declaration (Year 2)",
                 WORK_CERTIFICATE: "Work Certificate",
                 BANK_STATEMENT: "Bank Statements",
                 UTILITY_BILL: "Utility Bill",
                 TITLE_DEED: "Title Deed",
                 PROMISE_OF_SALE: "Promise of Sale",
                 BUILDING_PERMIT: "Building Permit",
                 PROFORMA_INVOICE: "Proforma Invoice",
                 CARTE_GRISE: "Vehicle Registration",
                 TECHNICAL_REPORT: "Technical Report",
                 ENROLLMENT_CERTIFICATE: "Enrollment Certificate",
                 FOREIGN_PAY_STUB: "Foreign Pay Stubs",
                 FOREIGN_BANK_STATEMENT: "Foreign Bank Statements"
            }
        }
    },
    transfer: {
        title: "Money Transfer",
        subtitle: "Send money securely and instantly",
        form: {
            sourceAccount: "Source Account",
            recipient: "Recipient",
            amount: "Amount (TND)",
            reference: "Transfer Reference",
            submit: "Send Transfer"
        },
        beneficiaries: {
            title: "Search Beneficiaries",
            addNew: "Add New",
            searchPlaceholder: "Search by authenticator..."
        },
        recent: {
            title: "Recent Transfers"
        }
    }
};

export type Translations = typeof en;
