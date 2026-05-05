export interface EducationalContent {
  title: string;
  blocks: {
    interestRate: { title: string; content: string };
    studyFees: { title: string; content: string };
    insurance: { title: string; content: string };
    monthlyPayment: { title: string; content: string };
  };
}

export interface LoanProductDetail {
  id: string;
  description: string;
  limits: string;
  duration: string;
  interestRate: string;
  partners?: string;
  requirements: string[];
}

export function getEducationalContent(lang: string): EducationalContent {
  const isEn = lang === 'en';
  return {
    title: isEn ? "How is your credit calculated?" : "Comment est calculé votre crédit ?",
    blocks: {
      interestRate: {
        title: isEn ? "Interest Rate" : "Taux d'Intérêt",
        content: isEn
          ? "Unlike sliding scales, our interest rates are determined by a transparent formula: the Central Bank's TMM (Taux Moyen du Marché) plus a fixed bank margin based on the loan category. This rate is locked in for your simulation."
          : "Contrairement aux taux progressifs, nos taux d'intérêt sont déterminés par une formule transparente : le TMM (Taux Moyen du Marché) de la Banque Centrale plus une marge bancaire fixe selon la catégorie du crédit. Ce taux est bloqué pour votre simulation."
      },
      studyFees: {
        title: isEn ? "Study Fees" : "Frais d'Étude",
        content: isEn
          ? "An administrative fee of approximately 2% of the total loan amount is applied for file processing."
          : "Des frais de dossier d'environ 2% du montant total du crédit sont appliqués pour le traitement administratif."
      },
      insurance: {
        title: isEn ? "Insurance" : "Assurance",
        content: isEn
          ? "To protect you and your family, 'Assuremprunt' (Life and Disability insurance) is integrated into your monthly payment. For real estate and auto loans, specific property/asset insurance is also required."
          : "Pour vous protéger, vous et votre famille, une assurance vie/invalidité ('Assuremprunt') est intégrée à votre mensualité. Pour les crédits immobiliers et automobiles, une assurance spécifique sur le bien est également requise."
      },
      monthlyPayment: {
        title: isEn ? "Monthly Payment" : "Mensualité",
        content: isEn
          ? "Your monthly payment is calculated based on the total borrowed amount, the fixed interest rate, and the duration you choose. Extending the duration lowers the monthly payment but increases the total cost of the credit."
          : "Votre mensualité est calculée sur la base du montant total emprunté, du taux d'intérêt fixe et de la durée choisie. Allonger la durée diminue la mensualité mais augmente le coût total du crédit."
      }
    }
  };
}

export function getLoanProductDetails(id: string, lang: string): LoanProductDetail | null {
  const isEn = lang === 'en';

  const defaults: LoanProductDetail = {
    id: id,
    description: isEn ? "Standard loan facility." : "Facilité de crédit standard.",
    limits: isEn ? "Subject to approval." : "Soumis à approbation.",
    duration: isEn ? "Varies" : "Variable",
    interestRate: "TMM + 7.0%",
    requirements: []
  };

  if (id === "CREDEX") return {
    id,
    description: isEn ? "Immediate liquidity for personal projects, medical emergencies, or travel." : "Liquidité immédiate pour vos projets personnels, urgences médicales ou voyages.",
    limits: "10,000 TND to 20,000 TND max.",
    duration: isEn ? "Up to 36 Months." : "Jusqu'à 36 Mois.",
    interestRate: "TMM + 7.0%.",
    requirements: isEn ? [
      "Requires 'Attestation de travail' confirming permanent status (Titularisation).",
      "Life insurance (Assuremprunt) is mandatory."
    ] : [
      "Exige une 'Attestation de travail' confirmant le statut de permanent (Titularisation).",
      "L'assurance vie (Assuremprunt) est obligatoire."
    ]
  };

  if (id === "TAKSIT") return {
    id,
    description: isEn ? "100% Point-of-sale financing for appliances, furniture, and IT." : "Financement à 100% sur le lieu de vente pour électroménager, meubles et informatique.",
    limits: isEn ? "Up to 100% of the pro-forma invoice." : "Jusqu'à 100% de la facture pro-forma.",
    duration: isEn ? "Up to 84 months (7 years) for certain high-end assets." : "Jusqu'à 84 mois (7 ans) pour certains biens de grande valeur.",
    interestRate: "TMM + 7.0%.",
    partners: isEn ? "Valid only with partners like Mytek, Global Net, Agora, Ooredoo, etc." : "Valable uniquement chez des partenaires comme Mytek, Global Net, Agora, Ooredoo, etc.",
    requirements: isEn ? [
      "Requires a pro-forma invoice from the partner.",
      "3 months of bank statements."
    ] : [
      "Nécessite une facture pro-forma du partenaire.",
      "3 mois d'extraits bancaires."
    ]
  };

  if (id === "AUTO_NEUF" || id === "AUTO_OCCASION") return {
    id,
    description: isEn ? "Financing for new and used vehicles based on Fiscal Horsepower (CV)." : "Financement de véhicules neufs et d'occasion selon la puissance fiscale (CV).",
    limits: isEn ? "4 CV: Up to 80% (Max 50k TND) | 5-8 CV: Up to 60% (Max 50k TND) | 9+ CV: Up to 30% (Max 50k TND)." : "4 CV: Jusqu'à 80% (Max 50k TND) | 5-8 CV: Jusqu'à 60% (Max 50k TND) | 9+ CV: Jusqu'à 30% (Max 50k TND).",
    duration: isEn ? "Up to 7 Years (84 months)." : "Jusqu'à 7 Ans (84 mois).",
    interestRate: "TMM + 5.0% to TMM + 7.0%.",
    requirements: isEn ? [
      "Used cars require a technical inspection and a copy of the 'Carte Grise'.",
      "Comprehensive Auto Insurance is mandatory."
    ] : [
      "Les voitures d'occasion nécessitent une visite technique et une copie de la 'Carte Grise'.",
      "Une assurance automobile tous risques est obligatoire."
    ]
  };

  if (id === "MELKI" || id === "BINAA" || id === "ARDHI") return {
    id,
    description: isEn ? "Financing for the acquisition of a completed new or old housing unit (or construction/land)." : "Financement pour l'acquisition d'un logement neuf ou ancien (ou construction/terrain).",
    limits: isEn ? "Up to 80% of the total acquisition cost (including fees). Requires 20% self-financing." : "Jusqu'à 80% du coût total d'acquisition. Nécessite 20% d'autofinancement.",
    duration: isEn ? "Up to 25 Years. Includes an optional 3-month grace period." : "Jusqu'à 25 Ans. Inclut un délai de grâce optionnel de 3 mois.",
    interestRate: "TMM + 3.0% to TMM + 5.0%.",
    requirements: isEn ? [
      "Requires a 'Promesse de Vente' (Promise of Sale) and a clear 'Titre Foncier' (Title Deed).",
      "Fire insurance (Assurance Incendie) is mandatory."
    ] : [
      "Nécessite une 'Promesse de Vente' et un 'Titre Foncier' propre.",
      "L'assurance incendie est obligatoire."
    ]
  };

  if (id === "PREMIER_LOGEMENT") return {
    id,
    description: isEn ? "State-sponsored initiative for middle-income families buying their first home." : "Initiative soutenue par l'État pour les familles à revenu moyen achetant leur premier logement.",
    limits: isEn ? "Property must be at least S+2 and cannot exceed 220,000 TND (excluding VAT)." : "Le bien doit être au moins un S+2 et ne peut excéder 220 000 TND (hors TVA).",
    duration: isEn ? "Up to 25 Years." : "Jusqu'à 25 Ans.",
    interestRate: isEn ? "Bank finances 80%. State finances 20% self-financing at 0% interest." : "La banque finance 80%. L'État finance les 20% d'autofinancement à taux 0%.",
    requirements: isEn ? [
      "Strict income limits relative to the minimum wage apply."
    ] : [
      "Des limites de revenus stricts par rapport au SMIG s'appliquent."
    ]
  };

  if (id === "DARI_FI_BLEDI") return {
    id,
    description: isEn ? "Specialized remote financing for Tunisians Residing Abroad (TRE)." : "Financement à distance spécialisé pour les Tunisiens Résidant à l'Étranger (TRE).",
    limits: isEn ? "Uncapped, determined by repayment capacity. Up to 80% financing if holding specific Packs." : "Non plafonné, selon la capacité de remboursement. Jusqu'à 80% de financement avec des Packs spécifiques.",
    duration: isEn ? "Up to 20 Years." : "Jusqu'à 20 Ans.",
    interestRate: "TMM + 3.0% to TMM + 5.0%.",
    requirements: isEn ? [
      "Requires a CDI (Permanent Contract) in the foreign jurisdiction.",
      "Minimum income of 2,500 EUR required for the 80% financing tier."
    ] : [
      "Nécessite un CDI (Contrat à Durée Indéterminée) à l'étranger.",
      "Revenu minimum de 2 500 EUR requis pour le palier de 80% de financement."
    ]
  };

  return defaults;
}
