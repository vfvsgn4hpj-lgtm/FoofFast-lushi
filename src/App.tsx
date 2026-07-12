import React, { useState, useEffect } from 'react';
import { ActiveRole, Restaurant, Rider, Order, OrderStatus, MenuItem } from './types';
import { INITIAL_RESTAURANTS, INITIAL_RIDERS, INITIAL_ORDERS, CONGO_USD_RATE } from './data/mockData';
import ClientInterface from './components/client/ClientInterface';
import RestaurantInterface from './components/cuisine/RestaurantInterface';
import LivreurInterface from './components/moto/LivreurInterface';
import AdminInterface from './components/admin/AdminInterface';
import LoginPage from './components/LoginPage';
import { Bike, ShieldAlert, Heart, ChefHat, ExternalLink, LogOut, UserCheck, ShoppingCart, ShieldCheck, User, Home } from 'lucide-react';

interface UserProfile {
  role: ActiveRole;
  name?: string;
  phone?: string;
  city?: 'Lubumbashi';
  restaurantId?: string;
  riderId?: string;
}

export default function App() {
  // Core shared application state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('foodfast_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    return window.location.hash || '#/login';
  });
  const [restaurants, setRestaurants] = useState<Restaurant[]>(() => {
    const saved = localStorage.getItem('foodfast_restaurants_v1');
    return saved ? JSON.parse(saved) : INITIAL_RESTAURANTS;
  });
  const [riders, setRiders] = useState<Rider[]>(() => {
    const saved = localStorage.getItem('foodfast_riders_v1');
    return saved ? JSON.parse(saved) : INITIAL_RIDERS;
  });
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [activeClientOrder, setActiveClientOrder] = useState<Order | null>(null);
  const [usdToCdfRate, setUsdToCdfRate] = useState<number>(() => {
    const saved = localStorage.getItem('foodfast_usd_to_cdf_rate');
    return saved ? parseInt(saved, 10) : CONGO_USD_RATE;
  });

  // Sync restaurants and riders to localStorage
  useEffect(() => {
    localStorage.setItem('foodfast_restaurants_v1', JSON.stringify(restaurants));
  }, [restaurants]);

  useEffect(() => {
    localStorage.setItem('foodfast_riders_v1', JSON.stringify(riders));
  }, [riders]);

  const handleUpdateUsdToCdfRate = (newRate: number) => {
    setUsdToCdfRate(newRate);
    localStorage.setItem('foodfast_usd_to_cdf_rate', newRate.toString());
  };

  const handleSetRestaurantPassword = (restaurantId: string, password: string) => {
    setRestaurants(prev => prev.map(r => {
      if (r.id === restaurantId) {
        return { ...r, password };
      }
      return r;
    }));
  };

  const handleSetRiderPassword = (riderId: string, password: string) => {
    setRiders(prev => prev.map(r => {
      if (r.id === riderId) {
        return { ...r, password };
      }
      return r;
    }));
  };

  const handleResetRestaurantPassword = (restaurantId: string) => {
    setRestaurants(prev => prev.map(r => {
      if (r.id === restaurantId) {
        const copy = { ...r };
        delete copy.password;
        return copy;
      }
      return r;
    }));
  };

  const handleResetRiderPassword = (riderId: string) => {
    setRiders(prev => prev.map(r => {
      if (r.id === riderId) {
        const copy = { ...r };
        delete copy.password;
        return copy;
      }
      return r;
    }));
  };

  // Sync hash changes to currentRoute state
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(window.location.hash || '#/login');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Sync user state and hash-route redirects
  useEffect(() => {
    if (!currentUser) {
      if (window.location.hash !== '#/login') {
        window.location.hash = '#/login';
      }
      localStorage.removeItem('foodfast_user');
    } else {
      localStorage.setItem('foodfast_user', JSON.stringify(currentUser));
      if (window.location.hash === '#/login' || !window.location.hash) {
        if (currentUser.role === 'CLIENT') window.location.hash = '#/client';
        else if (currentUser.role === 'RESTAURANT') window.location.hash = '#/cuisine';
        else if (currentUser.role === 'LIVREUR') window.location.hash = '#/moto';
        else if (currentUser.role === 'ADMIN') window.location.hash = '#/admin';
      }
    }
  }, [currentUser]);

  // Route Guard to protect endpoints
  useEffect(() => {
    if (!currentUser && currentRoute !== '#/login') {
      window.location.hash = '#/login';
    } else if (currentUser) {
      // Admins are allowed to navigate anywhere. Non-admins are locked to their roles.
      if (currentUser.role !== 'ADMIN') {
        const expectedRoute = 
          currentUser.role === 'CLIENT' ? '#/client' :
          currentUser.role === 'RESTAURANT' ? '#/cuisine' :
          currentUser.role === 'LIVREUR' ? '#/moto' : '#/login';
        
        if (currentRoute !== expectedRoute) {
          window.location.hash = expectedRoute;
        }
      }
    }
  }, [currentUser, currentRoute]);

  // Helper function to resolve localized presentation name
  const getUserProfileLabel = () => {
    if (!currentUser) return '';
    if (currentUser.role === 'CLIENT') {
      return `Client : ${currentUser.name || 'Visiteur'} (${currentUser.city})`;
    }
    if (currentUser.role === 'RESTAURANT') {
      const rest = restaurants.find(r => r.id === currentUser.restaurantId);
      return `Cuisine : ${rest ? rest.name : 'Restaurant Partenaire'}`;
    }
    if (currentUser.role === 'LIVREUR') {
      const rider = riders.find(r => r.id === currentUser.riderId);
      return `Coursier : ${rider ? rider.name : 'Livreur'}`;
    }
    if (currentUser.role === 'ADMIN') {
      return `Admin Général Lushi`;
    }
    return '';
  };

  const handleLoginSuccess = (
    role: ActiveRole,
    details: {
      name?: string;
      phone?: string;
      city?: 'Lubumbashi';
      restaurantId?: string;
      riderId?: string;
    }
  ) => {
    setCurrentUser({ role, ...details });
  };

  const handleLogOut = () => {
    setCurrentUser(null);
  };

  // 1. Placement of new orders by clients
  const handlePlaceOrder = (newOrderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentStatus'>) => {
    const nextId = `order-${Date.now()}`;
    const newOrder: Order = {
      ...newOrderData,
      id: nextId,
      status: 'PENDING',
      paymentStatus: newOrderData.paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PAID',
      createdAt: new Date().toISOString()
    };

    setOrders(prev => [newOrder, ...prev]);
    // Immediately lock client tracking into this new order
    setActiveClientOrder(newOrder);
  };

  // 2. Updating status of orders (shared between Restaurant, Rider and Admin actions)
  const handleUpdateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders(prev => {
      return prev.map(order => {
        if (order.id === orderId) {
          const updated = { ...order, status: nextStatus };
          
          // Auto update cash pay when delivered
          if (nextStatus === 'DELIVERED') {
            updated.paymentStatus = 'PAID';
          }
          return updated;
        }
        return order;
      });
    });

    // If order is delivered or cancelled, release any assigned rider back to AVAILABLE
    if (nextStatus === 'DELIVERED' || nextStatus === 'CANCELLED') {
      const orderToRelease = orders.find(o => o.id === orderId);
      if (orderToRelease && orderToRelease.riderId) {
        setRiders(prevRiders => {
          return prevRiders.map(r => {
            if (r.id === orderToRelease.riderId) {
              return { ...r, status: 'AVAILABLE', currentOrderId: undefined };
            }
            return r;
          });
        });
      }
    }

    // Keep active tracker in sync if selected by client
    setActiveClientOrder(prev => {
      if (prev && prev.id === orderId) {
        const nextOrderStatus = nextStatus;
        const paymentStatusResult = nextStatus === 'DELIVERED' ? 'PAID' : prev.paymentStatus;
        return { ...prev, status: nextOrderStatus, paymentStatus: paymentStatusResult };
      }
      return prev;
    });
  };

  // 3. Riders accepting a delivery packages (READY_FOR_PICKUP)
  const handleClaimOrder = (orderId: string, riderId: string, riderName: string) => {
    setOrders(prev => {
      return prev.map(order => {
        if (order.id === orderId) {
          return { 
            ...order, 
            status: 'DELIVERING', 
            riderId, 
            riderName 
          };
        }
        return order;
      });
    });

    // Update Rider's own tracking state to Busy
    setRiders(prev => {
      return prev.map(r => {
        if (r.id === riderId) {
          return { ...r, status: 'DELIVERING', currentOrderId: orderId };
        }
        return r;
      });
    });

    // Keep active client tracker in sync
    setActiveClientOrder(prev => {
      if (prev && prev.id === orderId) {
        return { ...prev, status: 'DELIVERING', riderId, riderName };
      }
      return prev;
    });
  };

  // 4. Restaurant manual stock controller toggles
  const handleToggleMenuItemAvailability = (restaurantId: string, menuItemId: string) => {
    setRestaurants(prev => {
      return prev.map(res => {
        if (res.id === restaurantId) {
          const nextMenu = res.menu.map(item => {
            if (item.id === menuItemId) {
              return { ...item, isAvailable: !item.isAvailable };
            }
            return item;
          });
          return { ...res, menu: nextMenu };
        }
        return res;
      });
    });
  };

  // 4b. Add new item to restaurant's menu
  const handleAddMenuItem = (restaurantId: string, newItemData: Omit<MenuItem, 'id' | 'isAvailable'>) => {
    setRestaurants(prev => {
      return prev.map(res => {
        if (res.id === restaurantId) {
          const newItem: MenuItem = {
            ...newItemData,
            id: `menu-item-${Date.now()}`,
            isAvailable: true
          };
          return {
            ...res,
            menu: [...res.menu, newItem]
          };
        }
        return res;
      });
    });
  };

  // 5b. Admin registers a new rider to the fleet
  const handleAddRider = (newRiderData: Omit<Rider, 'id' | 'status' | 'rating'>) => {
    const nextId = `rider-${Date.now()}`;
    const newRider: Rider = {
      ...newRiderData,
      id: nextId,
      status: 'AVAILABLE',
      rating: 5.0,
      ratingsCount: 1
    };
    setRiders(prev => [...prev, newRider]);
  };

  // 5c. Customer rates the assigned rider on delivery completion
  const handleRateRider = (orderId: string, riderId: string, ratingValue: number) => {
    // 1. Update the rider's average rating
    setRiders(prevRiders => {
      return prevRiders.map(r => {
        if (r.id === riderId) {
          const prevCount = r.ratingsCount ?? 5; // assume a base of 5 ratings if not tracked
          const nextCount = prevCount + 1;
          const nextRating = parseFloat(((r.rating * prevCount + ratingValue) / nextCount).toFixed(1));
          return {
            ...r,
            rating: nextRating,
            ratingsCount: nextCount
          };
        }
        return r;
      });
    });

    // 2. Update the order with the given rating
    setOrders(prevOrders => {
      return prevOrders.map(o => {
        if (o.id === orderId) {
          return { ...o, riderRating: ratingValue };
        }
        return o;
      });
    });

    // 3. Keep current active tracker in sync
    setActiveClientOrder(prev => {
      if (prev && prev.id === orderId) {
        return { ...prev, riderRating: ratingValue };
      }
      return prev;
    });
  };

  // 5. Admin registered partner creator callback
  const handleAddRestaurant = (newResData: Omit<Restaurant, 'id' | 'menu' | 'rating'>) => {
    const nextId = `rest-${Date.now()}`;
    
    // Setup a pre-loaded delicious default Congo menu checklist so the new restaurant is immediately operational!
    const defaultNewMenu: MenuItem[] = [
      {
        id: `menu-new-1`,
        name: 'Grand Plateau de Ntaba Mixte',
        description: 'Chèvre grillé braisé aux herbes, frites de patates douces, kuku et piment pili-pili vert.',
        priceUSD: 16.50,
        priceCDF: 46200,
        category: 'Spécialités RDC',
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        id: `menu-new-2`,
        name: 'Plat de Kamundele Gourmet (Lot de 5)',
        description: 'Brochettes de rumsteck tendre épicé, rissolées avec beignets congolais Mikate.',
        priceUSD: 10.00,
        priceCDF: 28000,
        category: 'Grillades',
        image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        id: `menu-new-3`,
        name: 'Glaçons de Citronnade locale',
        description: 'Boisson rafraîchissante pressée au gingembre frais de Kisangani.',
        priceUSD: 2.00,
        priceCDF: 5600,
        category: 'Boissons',
        image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&auto=format&fit=crop&q=80',
        isAvailable: true
      }
    ];

    const newRestaurant: Restaurant = {
      ...newResData,
      id: nextId,
      rating: 4.9,
      menu: defaultNewMenu
    };

    setRestaurants(prev => [newRestaurant, ...prev]);
  };

  // Toggle standard Rider Offline/Online state
  const handleToggleRiderStatus = (riderId: string) => {
    setRiders(prev => {
      return prev.map(r => {
        if (r.id === riderId) {
          const nextStatus = r.status === 'OFFLINE' ? 'AVAILABLE' : 'OFFLINE';
          return { ...r, status: nextStatus };
        }
        return r;
      });
    });
  };

  // Restart data simulation to initial
  const restartDemoData = () => {
    setRestaurants(INITIAL_RESTAURANTS);
    setRiders(INITIAL_RIDERS);
    setOrders(INITIAL_ORDERS);
    setActiveClientOrder(null);
    setUsdToCdfRate(CONGO_USD_RATE);
    localStorage.removeItem('foodfast_restaurants_v1');
    localStorage.removeItem('foodfast_riders_v1');
    localStorage.removeItem('foodfast_usd_to_cdf_rate');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-teal-500 selection:text-white" id="foodfast-application-root">
      
      {/* Platform Upper Top Bar Brand Banner */}
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30" id="main-brand-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          <div className="flex items-center gap-2.5">
            <div className="bg-green-600 p-2.5 rounded-xl shadow-lg shadow-green-500/20 text-white">
              <Bike className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black tracking-widest text-white uppercase">FOODFAST LUSHI</span>
                <span className="text-[10px] bg-green-600 text-white font-extrabold px-1.5 py-0.5 rounded font-mono">LUSHI</span>
              </div>
              <p className="text-[9px] text-slate-400 font-medium tracking-tight mt-0.5">Le Deliveroo Lushois • Fièrement Katangais</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold">
            {/* Currency switcher mock metadata badge */}
            <div className="hidden sm:flex items-center gap-2 bg-slate-800 py-1.5 px-3 rounded-lg border border-slate-700/60 font-mono text-[11px] text-green-400">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
              <span>1 USD = {usdToCdfRate} FC</span>
            </div>

            {currentUser && (
              <div className="flex items-center gap-2 bg-slate-850 py-1 px-2.5 sm:px-3 rounded-xl border border-slate-700/60 text-slate-200 shadow-inner">
                <span className="truncate max-w-[160px] text-[10px] sm:text-[11px] font-bold text-green-400">{getUserProfileLabel()}</span>
                <button
                  type="button"
                  onClick={handleLogOut}
                  title="Se déconnecter"
                  className="p-1 text-slate-400 hover:text-rose-400 rounded transition duration-200 cursor-pointer hover:bg-slate-800"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Quick dispatch support note */}
            <div className="hidden lg:block text-slate-400">
              Assistance Lushi : <strong className="text-white">+243 812 345 678</strong>
            </div>
          </div>

        </div>
      </header>

      {/* Main Core View Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {!currentUser ? (
          <LoginPage 
            restaurants={restaurants} 
            riders={riders} 
            onLoginSuccess={handleLoginSuccess}
            onSetRestaurantPassword={handleSetRestaurantPassword}
            onSetRiderPassword={handleSetRiderPassword}
          />
        ) : (
          <>
            {/* Super-Admin demo role switcher header */}
            {currentUser.role === 'ADMIN' && (
              <div className="bg-slate-900 text-white rounded-2xl mb-8 p-4 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4" id="admin-demo-navbar">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-green-500 shrink-0" />
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-green-400">Portail Super-Administrateur</h3>
                    <p className="text-[11px] text-slate-400">En tant qu'administrateur, vous pouvez naviguer à travers tous les terminaux de l'écosystème.</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    onClick={() => { window.location.hash = '#/client'; }}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      currentRoute === '#/client' ? 'bg-green-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Client</span>
                  </button>
                  <button
                    onClick={() => { window.location.hash = '#/cuisine'; }}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      currentRoute === '#/cuisine' ? 'bg-green-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <ChefHat className="w-3.5 h-3.5" />
                    <span>Cuisine</span>
                  </button>
                  <button
                    onClick={() => { window.location.hash = '#/moto'; }}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      currentRoute === '#/moto' ? 'bg-green-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <Bike className="w-3.5 h-3.5" />
                    <span>Moto</span>
                  </button>
                  <button
                    onClick={() => { window.location.hash = '#/admin'; }}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      currentRoute === '#/admin' ? 'bg-green-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin</span>
                  </button>
                </div>
              </div>
            )}

            {/* Dynamic component loading based on chosen route */}
            <div className="transition-all duration-300">
              {currentRoute === '#/client' && (
                <ClientInterface
                  restaurants={restaurants}
                  orders={orders}
                  onPlaceOrder={handlePlaceOrder}
                  activeClientOrder={activeClientOrder}
                  setActiveClientOrder={setActiveClientOrder}
                  onRateRider={handleRateRider}
                  loggedInClient={{
                    name: currentUser.name,
                    phone: currentUser.phone,
                    city: currentUser.city
                  }}
                  usdToCdfRate={usdToCdfRate}
                />
              )}

              {currentRoute === '#/cuisine' && (
                <RestaurantInterface
                  restaurants={restaurants}
                  orders={orders}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onToggleMenuItemAvailability={handleToggleMenuItemAvailability}
                  onAddMenuItem={handleAddMenuItem}
                  usdToCdfRate={usdToCdfRate}
                />
              )}

              {currentRoute === '#/moto' && (
                <LivreurInterface
                  riders={riders}
                  orders={orders}
                  onClaimOrder={handleClaimOrder}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onToggleRiderStatus={handleToggleRiderStatus}
                  usdToCdfRate={usdToCdfRate}
                />
              )}

              {currentRoute === '#/admin' && (
                <AdminInterface
                  restaurants={restaurants}
                  riders={riders}
                  orders={orders}
                  onAddRestaurant={handleAddRestaurant}
                  onResetDemoData={restartDemoData}
                  onAddRider={handleAddRider}
                  onResetRestaurantPassword={handleResetRestaurantPassword}
                  onResetRiderPassword={handleResetRiderPassword}
                  usdToCdfRate={usdToCdfRate}
                  onUpdateUsdToCdfRate={handleUpdateUsdToCdfRate}
                />
              )}
            </div>
          </>
        )}

      </main>

      {/* Standard Footer */}
      <footer className="bg-slate-900 text-white border-t border-slate-805 mt-20 py-8" id="platform-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <div>
            <p className="font-bold text-white text-sm">FoodFast Lushi S.A.R.L.</p>
            <p className="mt-1">Plateforme technologique de livraison de repas. Lubumbashi, République Démocratique du Congo.</p>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5">
            <p className="flex items-center gap-1 justify-center sm:justify-start">
              Fait avec <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" /> pour la population de Lubumbashi
            </p>
            <p className="text-[10px] text-slate-500">© 2026 FoodFast Lushi. Tous droits réservés.</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
