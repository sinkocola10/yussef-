import { Translations } from './en';

export const fr: Translations = {
    sidebar: {
        dashboard: "Tableau de bord",
        transaction: "Transaction",
        transfer: "Virement",
        trading: "Trading",
        credit: "Crédit",
        appointment: "Rendez-vous",
        saving: "Épargne",
        settings: "Paramètres",
        getHelp: "Obtenir de l'aide",
        support: "Support",
        logOut: "Déconnexion",
    },
    header: {
        search: "Rechercher...",
        profile: "Profil",
    },
    dashboard: {
        title: "Tableau de bord",
    },
    appointment: {
        title: 'Prendre Rendez-vous',
        subtitle: 'Planifiez une visite avec nos conseillers',
        form: {
            service: 'Type de Service',
            branch: 'Agence',
            date: 'Sélectionner la Date',
            time: 'Sélectionner l\'Heure',
            submit: 'Confirmer le Rendez-vous'
        },
        services: {
            general: 'Demande Générale',
            credit: 'Crédits et Prêts',
            saving: 'Épargne et Investissement',
            account: 'Gestion de Compte'
        },
        list: {
            upcoming: 'Prochains Rendez-vous',
            past: 'Rendez-vous Passés',
            no_upcoming: 'Aucun rendez-vous à venir.',
            cancel: 'Annuler',
            cancel_confirm: 'Annuler ce rendez-vous ?',
            cancel_modal_title: 'Annuler le rendez-vous ?',
            cancel_modal_description: 'Êtes-vous sûr de vouloir annuler ce rendez-vous ? Vous pourrez en reprendre un à tout moment.',
            cancel_modal_keep: 'Garder le rendez-vous',
            cancel_modal_confirm: 'Oui, annuler',
            cancel_modal_confirming: 'Annulation…',
            status: {
                confirmed: 'Confirmé',
                pending: 'En attente',
                completed: 'Terminé',
                cancelled: 'Annulé'
            }
        },
        booked_success: 'Rendez-vous réservé avec succès.',
        loading_services: 'Chargement des options...'
    },
    credit: {
        title: "Crédits et Prêts",
        subtitle: "Demandez un crédit adapté à vos besoins",
        myApplications: "Mes Demandes",
        newApplication: "Nouvelle Demande",
        step1: "1. Type de Crédit",
        step2: "2. Détails du Crédit",
        step3: "3. Documents",
        step4: "4. Révision & Soumission",
        loanTypes: {
            CREDEX: "Credex (Crédit Consommation)",
            TAKSIT: "Crédit Taksit",
            ETUDES: "Crédit Études",
            AUTO_NEUF: "Crédit Auto (Neuf)",
            AUTO_OCCASION: "Crédit Auto (Occasion)",
            MELKI: "Crédit Immobilier (Melki)",
            BINAA: "Crédit Construction (Binaa)",
            ARDHI: "Crédit Terrain (Ardhi)",
            PREMIER_LOGEMENT: "Premier Logement",
            DARI_FI_BLEDI: "Crédit Diaspora (Dari Fi Bledi)"
        },
        employmentType: "Type d'Emploi",
        monthlyIncome: "Revenu Mensuel Net (TND)",
        amountRequested: "Montant du Crédit (TND)",
        durationMonths: "Durée (Mois)",
        vehicleFiscalPower: "Puissance Fiscale (CV)",
        vehicleValue: "Valeur du Véhicule (TND)",
        propertyValue: "Valeur du Bien (TND)",
        purpose: "Motif / Description",
        next: "Suivant",
        back: "Retour",
        submit: "Soumettre la Demande",
        status: {
            PENDING: "En Attente",
            UNDER_REVIEW: "En Cours d'Étude",
            APPROVED: "Approuvé",
            REJECTED: "Refusé"
        },
        simulator: {
            title: "Simulateur de Crédit",
            monthlyPayment: "Mensualité Estimée",
            interestRate: "Taux d'Intérêt Indicatif",
            note: "Avertissement : Cette simulation est fournie à titre indicatif."
        },
        documents: {
            title: "Documents Requis",
            upload: "Télécharger",
            delete: "Supprimer",
            types: {
                 CIN: "Carte d'Identité (CIN)",
                 PAY_STUB: "Fiches de Paie",
                 PAY_STUB_MONTH_1: "Fiche de Paie (Dernier Mois)",
                 PAY_STUB_MONTH_2: "Fiche de Paie (Mois -2)",
                 PAY_STUB_MONTH_3: "Fiche de Paie (Mois -3)",
                 WORK_CERTIFICATE_TITULARISATION: "Attestation de Travail (Titularisation)",
                 PENSION_CERTIFICATE: "Attestation de Pension (CNSS/CNRPS)",
                 PATENTE: "Patente",
                 INCOME_DECLARATION_Y1: "Déclaration de Revenus (Année 1)",
                 INCOME_DECLARATION_Y2: "Déclaration de Revenus (Année 2)",
                 WORK_CERTIFICATE: "Attestation de Travail",
                 BANK_STATEMENT: "Extraits Bancaires",
                 UTILITY_BILL: "Facture STEG/SONEDE",
                 TITLE_DEED: "Titre de Propriété",
                 PROMISE_OF_SALE: "Promesse de Vente",
                 BUILDING_PERMIT: "Permis de Bâtir",
                 PROFORMA_INVOICE: "Facture Proforma",
                 CARTE_GRISE: "Carte Grise",
                 TECHNICAL_REPORT: "Rapport d'Expertise",
                 ENROLLMENT_CERTIFICATE: "Attestation d'Inscription",
                 FOREIGN_PAY_STUB: "Fiches de Paie Étrangères",
                 FOREIGN_BANK_STATEMENT: "Extraits Bancaires Étrangers"
            }
        }
    },
    transfer: {
        title: "Virement Bancaire",
        subtitle: "Envoyez de l'argent de manière sécurisée et instantanée",
        form: {
            sourceAccount: "Compte source",
            recipient: "Bénéficiaire",
            amount: "Montant (TND)",
            reference: "Motif du virement",
            submit: "Envoyer le virement"
        },
        beneficiaries: {
            title: "Rechercher un bénéficiaire",
            addNew: "Nouveau",
            searchPlaceholder: "Rechercher par identifiant..."
        },
        recent: {
            title: "Virements Récents"
        }
    }
};
