"""Insurance bundle metadata — names, icons, colors, descriptions."""

BUNDLE_NAMES = [
    "Auto_Comprehensive", "Auto_Liability_Basic", "Basic_Health",
    "Family_Comprehensive", "Health_Dental_Vision", "Home_Premium",
    "Home_Standard", "Premium_Health_Life", "Renter_Basic", "Renter_Premium",
]

BUNDLES = [
    {
        "id": 0, "name": "Auto Comprehensive", "code": "Auto_Comprehensive",
        "icon": "🚗", "color": "#3B82F6", "gradient": "from-blue-500 to-blue-700",
        "description": "Full vehicle coverage including collision, theft, and natural disasters.",
        "covers": ["Collision damage", "Theft & vandalism", "Natural disasters", "Third-party liability", "Roadside assistance"],
        "ideal_for": "Vehicle owners wanting maximum protection",
    },
    {
        "id": 1, "name": "Auto Liability Basic", "code": "Auto_Liability_Basic",
        "icon": "🛡️", "color": "#6366F1", "gradient": "from-indigo-500 to-indigo-700",
        "description": "Essential auto liability meeting minimum legal requirements.",
        "covers": ["Bodily injury liability", "Property damage liability", "Legal defense costs"],
        "ideal_for": "Budget-conscious drivers needing minimum legal coverage",
    },
    {
        "id": 2, "name": "Basic Health", "code": "Basic_Health",
        "icon": "💊", "color": "#10B981", "gradient": "from-emerald-500 to-emerald-700",
        "description": "Fundamental health insurance covering essential medical needs.",
        "covers": ["Doctor visits", "Hospital stays", "Emergency care", "Prescription drugs", "Preventive care"],
        "ideal_for": "Individuals seeking affordable core health coverage",
    },
    {
        "id": 3, "name": "Family Comprehensive", "code": "Family_Comprehensive",
        "icon": "👨‍👩‍👧‍👦", "color": "#F59E0B", "gradient": "from-amber-500 to-amber-700",
        "description": "All-in-one family protection spanning health, dental, vision, and life.",
        "covers": ["Full health coverage", "Dental & vision", "Life insurance", "Pediatric care", "Maternity benefits"],
        "ideal_for": "Families with children needing comprehensive coverage",
    },
    {
        "id": 4, "name": "Health Dental Vision", "code": "Health_Dental_Vision",
        "icon": "🦷", "color": "#8B5CF6", "gradient": "from-violet-500 to-violet-700",
        "description": "Enhanced health plan including full dental and vision benefits.",
        "covers": ["Extended health", "Dental procedures", "Eye exams & glasses", "Orthodontics", "Specialist visits"],
        "ideal_for": "Health-conscious individuals wanting dental and vision",
    },
    {
        "id": 5, "name": "Home Premium", "code": "Home_Premium",
        "icon": "🏠", "color": "#EC4899", "gradient": "from-pink-500 to-pink-700",
        "description": "Premium homeowner protection with extended replacement coverage.",
        "covers": ["Structure coverage", "Personal property", "Liability protection", "Additional living expenses", "Valuable items rider"],
        "ideal_for": "Homeowners with high-value properties",
    },
    {
        "id": 6, "name": "Home Standard", "code": "Home_Standard",
        "icon": "🏡", "color": "#14B8A6", "gradient": "from-teal-500 to-teal-700",
        "description": "Standard homeowner insurance covering structure and belongings.",
        "covers": ["Dwelling protection", "Personal belongings", "Basic liability", "Fire & storm damage"],
        "ideal_for": "Homeowners seeking reliable standard coverage",
    },
    {
        "id": 7, "name": "Premium Health Life", "code": "Premium_Health_Life",
        "icon": "❤️‍🩹", "color": "#EF4444", "gradient": "from-red-500 to-red-700",
        "description": "Top-tier health and life insurance with premium benefits.",
        "covers": ["Comprehensive health", "Term life insurance", "Critical illness", "Disability coverage", "Wellness programs"],
        "ideal_for": "Professionals wanting premium health + life protection",
    },
    {
        "id": 8, "name": "Renter Basic", "code": "Renter_Basic",
        "icon": "🔑", "color": "#F97316", "gradient": "from-orange-500 to-orange-700",
        "description": "Essential renter's insurance protecting personal belongings.",
        "covers": ["Personal property", "Liability coverage", "Loss of use", "Medical payments"],
        "ideal_for": "Renters wanting basic property protection",
    },
    {
        "id": 9, "name": "Renter Premium", "code": "Renter_Premium",
        "icon": "🏢", "color": "#A855F7", "gradient": "from-purple-500 to-purple-700",
        "description": "Enhanced renter's coverage with identity theft and high-value items.",
        "covers": ["Extended personal property", "Identity theft protection", "High-value items", "Temporary housing", "Pet damage liability"],
        "ideal_for": "Renters with valuable belongings or premium apartments",
    },
]
