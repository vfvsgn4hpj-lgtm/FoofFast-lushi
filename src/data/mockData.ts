import { Restaurant, Rider, Order } from '../types';

export const CONGO_USD_RATE = 2800; // Exchange rate indicator: 1 USD = 2800 CDF

export const DRY_CITIES = [
  {
    name: 'Lubumbashi',
    neighborhoods: ['Golf', 'Kamalondo', 'Centre-Ville', 'Ruashi', 'Carrefour', 'Bel-Air', 'Lido']
  }
] as const;

export const INITIAL_RESTAURANTS: Restaurant[] = [
  {
    id: 'rest-1',
    name: 'Le Petit Café',
    specialty: 'Café, Pâtisseries & Brunch l\'Élégant',
    description: 'Le rendez-vous incontournable de Lubumbashi pour un expresso de torréfaction fine, des viennoiseries pur beurre et des sandwichs gourmets croustillants.',
    bannerImage: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&auto=format&fit=crop&q=60',
    logoImage: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=120&auto=format&fit=crop&q=80',
    rating: 4.8,
    deliveryTime: 20,
    deliveryFeeUSD: 2.00,
    city: 'Lubumbashi',
    neighborhoods: ['Golf', 'Centre-Ville', 'Lido'],
    featured: true,
    menu: [
      {
        id: 'menu-1-1',
        name: 'Formule Brunch Lushi',
        description: 'Double Expresso ou thé parfumé, Croissant pur beurre frais du matin, jus d\'orange pressé et toast à l\'avocat local.',
        priceUSD: 9.50,
        priceCDF: 26600,
        category: 'Brunch',
        image: 'https://images.unsplash.com/photo-1513530534585-c7b1394c6d51?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        id: 'menu-1-2',
        name: 'Club Sandwich Poulet-Avocat',
        description: 'Pain de mie toasté de la boulangerie, effiloché de poulet fermier rôti, avocat fondant du Katanga, tomate fraîche et mayonnaise maison.',
        priceUSD: 8.00,
        priceCDF: 22400,
        category: 'Sandwichs',
        image: 'https://images.unsplash.com/photo-1567234669013-216f9961603c?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        id: 'menu-1-3',
        name: 'Tarte fine au Chocolat Belge & Bananes',
        description: 'Tartelette au chocolat noir de haute qualité parfumée à la vanille, avec de savoureuses bananes locales caramélisées.',
        priceUSD: 4.50,
        priceCDF: 12600,
        category: 'Pâtisseries',
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      }
    ]
  },
  {
    id: 'rest-2',
    name: 'Rocomas',
    specialty: 'Grillades Katangaises & Ntaba Fumante',
    description: 'Le maître incontesté du Ntaba tendre (viande de chèvre marinée) et des Kamundele dorés au feu de bois à Lubumbashi. Ambiance 100% Katangaise !',
    bannerImage: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=60',
    logoImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=120&auto=format&fit=crop&q=80',
    rating: 4.7,
    deliveryTime: 30,
    deliveryFeeUSD: 2.50,
    city: 'Lubumbashi',
    neighborhoods: ['Kamalondo', 'Centre-Ville', 'Ruashi', 'Carrefour'],
    featured: true,
    menu: [
      {
        id: 'menu-2-1',
        name: 'Ntaba Rocomas Classique (Portion)',
        description: 'Viande de chèvre soigneusement fumée puis braisée à la perfection au charbon de bois de Lubumbashi. Accompagnée d\'oignons frais croustillants et de notre pili-pili légendaire.',
        priceUSD: 14.00,
        priceCDF: 39200,
        category: 'Grillades',
        image: 'https://images.unsplash.com/photo-1532636875304-0c8fe119ff91?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        id: 'menu-2-2',
        name: 'Kamundele (Lot de 3 brochettes de Boeuf)',
        description: 'Trois grandes brochettes de bœuf tendre, marinées aux aromates sauvages du Katanga et grillées à la minute.',
        priceUSD: 7.00,
        priceCDF: 19600,
        category: 'Grillades',
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        id: 'menu-2-3',
        name: 'Chikwangue Artisanale de Lushi',
        description: 'Pain de manioc cuit à la vapeur sous des feuilles fraîches, indispensable avec le Ntaba Rocomas.',
        priceUSD: 2.00,
        priceCDF: 5600,
        category: 'Accompagnements',
        image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      }
    ]
  },
  {
    id: 'rest-3',
    name: 'Novohotel',
    specialty: 'Cuisine Gastronomique & Fine',
    description: 'Une cuisine de classe mondiale mariant le raffinement de la gastronomie européenne avec la richesse des terroirs et des poissons nobles de la RDC.',
    bannerImage: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&auto=format&fit=crop&q=60',
    logoImage: 'https://images.unsplash.com/photo-1560624052-449f5ddf0c31?w=120&auto=format&fit=crop&q=80',
    rating: 4.9,
    deliveryTime: 35,
    deliveryFeeUSD: 3.50,
    city: 'Lubumbashi',
    neighborhoods: ['Golf', 'Centre-Ville', 'Bel-Air'],
    featured: true,
    menu: [
      {
        id: 'menu-3-1',
        name: 'Médaillon de Capitaine Poêlé',
        description: 'Pavé de Capitaine sauvage juste saisi, sauce crémeuse émulsionnée au citron vert et au gingembre de la Tshopo, servi avec riz basmati parfumé.',
        priceUSD: 19.00,
        priceCDF: 53200,
        category: 'Poissons',
        image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        id: 'menu-3-2',
        name: 'T-Bone Steak Lubumbashi Sélection',
        description: 'Grande pièce de bœuf (400g) maturée sur place, grillée au beurre de truffe blanche et garnie de frites croustillantes à la fleur de sel.',
        priceUSD: 24.00,
        priceCDF: 67200,
        category: 'Viandes',
        image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        id: 'menu-3-3',
        name: 'Moelleux Cœur Coulant au Chocolat Local',
        description: 'Moelleux tiède au chocolat équatorial pur, avec son cœur coulant intense, servi avec une boule de crème glacée à la gousse de vanille.',
        priceUSD: 6.50,
        priceCDF: 18200,
        category: 'Desserts',
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      }
    ]
  }
];

export const INITIAL_RIDERS: Rider[] = [
  {
    id: 'rider-1',
    name: 'Gauthier Kabulo',
    phone: '+243 812 112 233',
    vehicle: 'Moto',
    status: 'AVAILABLE',
    rating: 4.9
  },
  {
    id: 'rider-2',
    name: 'Trésor Ilunga',
    phone: '+243 829 445 566',
    vehicle: 'Moto',
    status: 'DELIVERING',
    rating: 4.8,
    currentOrderId: 'order-101'
  },
  {
    id: 'rider-3',
    name: 'Dan Ndolo',
    phone: '+243 854 778 899',
    vehicle: 'Vélo',
    status: 'AVAILABLE',
    rating: 4.7
  },
  {
    id: 'rider-4',
    name: 'Placide Mukadi',
    phone: '+243 903 001 122',
    vehicle: 'Moto',
    status: 'OFFLINE',
    rating: 4.6
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'order-101',
    restaurantId: 'rest-1',
    restaurantName: 'Le Petit Café',
    restaurantLogo: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=120&auto=format&fit=crop&q=80',
    items: [
      {
        menuItem: INITIAL_RESTAURANTS[0].menu[0], // Formule Brunch
        quantity: 2
      },
      {
        menuItem: INITIAL_RESTAURANTS[0].menu[2], // Tartelette Chocolat
        quantity: 1
      }
    ],
    status: 'DELIVERING',
    totalUSD: 25.50, // (9.50*2) + 4.50 + 2.00 delivery
    totalCDF: 71400,
    clientName: 'Merveille Tshimanga',
    clientPhone: '+243 818 203 104',
    city: 'Lubumbashi',
    neighborhood: 'Golf',
    addressDetails: 'Avenue des Plaines, No. 12 (Près de l\'Université)',
    paymentMethod: 'M-PESA',
    paymentStatus: 'PAID',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    riderId: 'rider-2',
    riderName: 'Trésor Ilunga',
    notes: 'Jus d\'orange bien glacé s\'il vous plaît !'
  },
  {
    id: 'order-102',
    restaurantId: 'rest-2',
    restaurantName: 'Rocomas',
    restaurantLogo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=120&auto=format&fit=crop&q=80',
    items: [
      {
        menuItem: INITIAL_RESTAURANTS[1].menu[0], // Ntaba Rocomas
        quantity: 1
      },
      {
        menuItem: INITIAL_RESTAURANTS[1].menu[2], // Chikwangue
        quantity: 2
      }
    ],
    status: 'PENDING',
    totalUSD: 20.50, // 14.00 + (2.00 * 2) + 2.50 delivery
    totalCDF: 57400,
    clientName: 'Irène Mwamba',
    clientPhone: '+243 899 778 899',
    city: 'Lubumbashi',
    neighborhood: 'Centre-Ville',
    addressDetails: 'Avenue de la Nation, Immeuble Hypnose, Appartement 4B',
    paymentMethod: 'CASH_ON_DELIVERY',
    paymentStatus: 'PENDING',
    createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    notes: 'Ntaba bien fumée s\'il vous plaît, avec beaucoup d\'oignons.'
  }
];
