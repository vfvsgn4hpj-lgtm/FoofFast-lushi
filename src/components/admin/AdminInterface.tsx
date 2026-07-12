import React, { useState, useMemo, useEffect } from 'react';
import { Restaurant, Rider, Order, OrderStatus } from '../../types';
import { CONGO_USD_RATE, DRY_CITIES } from '../../data/mockData';
import { 
  Building2, Users, Receipt, Percent, Plus, Trash2,
  TrendingUp, Settings, MapPin, Radio, ShieldAlert, Check,
  Coins, RefreshCw, BarChart3, Bike, Key
} from 'lucide-react';

interface AdminInterfaceProps {
  restaurants: Restaurant[];
  riders: Rider[];
  orders: Order[];
  onAddRestaurant: (newRestaurant: Omit<Restaurant, 'id' | 'menu' | 'rating'>) => void;
  onResetDemoData: () => void;
  onAddRider: (newRider: Omit<Rider, 'id' | 'status' | 'rating'>) => void;
  onResetRestaurantPassword: (restaurantId: string) => void;
  onResetRiderPassword: (riderId: string) => void;
  usdToCdfRate?: number;
  onUpdateUsdToCdfRate?: (newRate: number) => void;
}

export default function AdminInterface({
  restaurants,
  riders,
  orders,
  onAddRestaurant,
  onResetDemoData,
  onAddRider,
  onResetRestaurantPassword,
  onResetRiderPassword,
  usdToCdfRate = CONGO_USD_RATE,
  onUpdateUsdToCdfRate
}: AdminInterfaceProps) {
  // 1. New Restaurant Form States
  const [newRestName, setNewRestName] = useState('');
  const [newRestSpecialty, setNewRestSpecialty] = useState('');
  const [newRestDesc, setNewRestDesc] = useState('');
  const [newRestCity, setNewRestCity] = useState<'Lubumbashi'>('Lubumbashi');
  const [newRestNeighborhoods, setNewRestNeighborhoods] = useState('');
  const [newRestTime, setNewRestTime] = useState<number>(30);
  const [newRestFee, setNewRestFee] = useState<number>(2.50);

  // New Rider Form States
  const [newRiderName, setNewRiderName] = useState('');
  const [newRiderPhone, setNewRiderPhone] = useState('');
  const [newRiderVehicle, setNewRiderVehicle] = useState<'Moto' | 'Vélo' | 'Trottinette'>('Moto');
  const [riderFormSuccess, setRiderFormSuccess] = useState(false);
  const [riderFormError, setRiderFormError] = useState<string | null>(null);

  // Exchange rate states
  const [rateInput, setRateInput] = useState(usdToCdfRate.toString());
  const [rateSuccess, setRateSuccess] = useState(false);
  const [rateError, setRateError] = useState<string | null>(null);

  useEffect(() => {
    setRateInput(usdToCdfRate.toString());
  }, [usdToCdfRate]);

  const handleRateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRate = parseInt(rateInput, 10);
    if (isNaN(parsedRate) || parsedRate <= 0) {
      setRateError("Veuillez saisir un taux valide supérieur à 0.");
      return;
    }
    setRateError(null);
    if (onUpdateUsdToCdfRate) {
      onUpdateUsdToCdfRate(parsedRate);
      setRateSuccess(true);
      setTimeout(() => setRateSuccess(false), 3000);
    }
  };

  // Success indicator for form submit
  const [formSuccess, setFormSuccess] = useState(false);
  const [restaurantFormError, setRestaurantFormError] = useState<string | null>(null);

  // Handle addition of rider
  const handleCreateRider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiderName || !newRiderPhone) {
      setRiderFormError('Veuillez renseigner le nom et le numéro de téléphone du livreur.');
      return;
    }
    setRiderFormError(null);

    onAddRider({
      name: newRiderName,
      phone: newRiderPhone,
      vehicle: newRiderVehicle
    });

    setNewRiderName('');
    setNewRiderPhone('');
    setNewRiderVehicle('Moto');

    setRiderFormSuccess(true);
    setTimeout(() => setRiderFormSuccess(false), 3000);
  };

  // 2. Compute Master Admin KPIs
  const masterStats = useMemo(() => {
    const totalTransactionsUSD = orders.reduce((sum, o) => sum + o.totalUSD, 0);
    const totalTransactionsCDF = totalTransactionsUSD * usdToCdfRate;

    // Platform commissions: 15% of total food transaction
    const commissionFundsUSD = totalTransactionsUSD * 0.15;
    const commissionFundsCDF = commissionFundsUSD * usdToCdfRate;

    const activeRidersCount = riders.filter(r => r.status !== 'OFFLINE').length;

    return {
      totalTransactionsUSD,
      totalTransactionsCDF,
      commissionFundsUSD,
      commissionFundsCDF,
      activeRidersCount,
      restaurantsCount: restaurants.length,
      ordersPlaced: orders.length
    };
  }, [orders, riders, restaurants, usdToCdfRate]);

  // Handle addition of partner
  const handleCreateRestaurant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRestName || !newRestSpecialty || !newRestDesc) {
      setRestaurantFormError('Veuillez remplir les informations requises pour enregistrer la filiale.');
      return;
    }
    setRestaurantFormError(null);

    // Split neighborhoods by comma and trim whitespaces
    const neighborhoodsArray = newRestNeighborhoods
      ? newRestNeighborhoods.split(',').map(n => n.trim()).filter(n => n.length > 0)
      : ['Centre-Ville'];

    onAddRestaurant({
      name: newRestName,
      specialty: newRestSpecialty,
      description: newRestDesc,
      bannerImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80',
      logoImage: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=120&auto=format&fit=crop&q=80',
      deliveryTime: Number(newRestTime),
      deliveryFeeUSD: Number(newRestFee),
      city: newRestCity,
      neighborhoods: neighborhoodsArray,
      featured: false
    });

    // Reset fields
    setNewRestName('');
    setNewRestSpecialty('');
    setNewRestDesc('');
    setNewRestNeighborhoods('');
    setNewRestTime(30);
    setNewRestFee(2.50);

    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 3000);
  };

  return (
    <div className="text-slate-800" id="admin-view-root">
      
      {/* Exchange Rate Adjustment Card (Taux de Change) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-xs mb-8 flex flex-col md:flex-row items-center justify-between gap-6" id="admin-rate-adjustment-panel">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl border border-teal-100">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
              Taux de Change USD / CDF
              <span className="text-[10px] bg-teal-100 text-teal-800 font-extrabold px-2 py-0.5 rounded">RDC</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Taux actuel : <strong className="text-teal-600 font-mono">1 USD = {usdToCdfRate.toLocaleString()} FC</strong>. Ajustez-le en fonction des fluctuations du marché de Lubumbashi.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5 w-full md:w-auto">
          <form onSubmit={handleRateSubmit} className="flex items-center gap-2.5 w-full md:w-auto shrink-0">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">1 USD =</span>
              <input
                type="number"
                required
                min="1000"
                max="10000"
                value={rateInput}
                onChange={(e) => setRateInput(e.target.value)}
                className="pl-14 pr-8 py-2 w-36 bg-slate-50 border border-slate-205 rounded-xl text-xs font-bold font-mono focus:outline-none focus:ring-1 focus:ring-teal-500 text-slate-800"
                placeholder="Ex: 2800"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">FC</span>
            </div>

            <button
              type="submit"
              className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl transition shadow-xs hover:shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin-hover" />
              Mettre à jour
            </button>
          </form>

          {rateSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold px-3 py-1 rounded-lg shadow-sm flex items-center gap-1 animate-pulse">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              Le taux a été mis à jour avec succès !
            </div>
          )}
          
          {rateError && (
            <div className="text-[10px] text-rose-600 font-bold">
              ⚠️ {rateError}
            </div>
          )}
        </div>
      </div>

      {/* Platform-wide Master KPI Dashboard view */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">CUMUL TRANSACTIONS RESEAU</span>
            <p className="text-xl font-black text-slate-100 mt-1">${masterStats.totalTransactionsUSD.toFixed(2)} USD</p>
            <p className="text-[10px] text-teal-400 font-mono">({masterStats.totalTransactionsCDF.toLocaleString()} FC)</p>
          </div>
          <div className="bg-slate-800 p-3 rounded-2xl text-teal-400"><TrendingUp className="w-5 h-5" /></div>
        </div>

        <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">REVENUS COMMISSIONS (15%)</span>
            <p className="text-xl font-black text-emerald-400 mt-1">${masterStats.commissionFundsUSD.toFixed(2)} USD</p>
            <p className="text-[10px] text-slate-400 font-mono">({masterStats.commissionFundsCDF.toLocaleString()} FC)</p>
          </div>
          <div className="bg-slate-800 p-3 rounded-2xl text-emerald-400"><Percent className="w-5 h-5" /></div>
        </div>

        <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">RESTAURANTS OFFICIELS</span>
            <p className="text-xl font-black mt-1 text-slate-100">{masterStats.restaurantsCount}</p>
            <p className="text-[10px] text-slate-400">Total partenaires RDC</p>
          </div>
          <div className="bg-slate-800 p-3 rounded-2xl text-amber-400"><Building2 className="w-5 h-5" /></div>
        </div>

        <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-extrabold uppercase">LIVREURS EN SERVICE</span>
            <p className="text-xl font-black text-slate-100 mt-1">{masterStats.activeRidersCount} / {riders.length}</p>
            <p className="text-[10px] text-slate-400">Riders actifs sur route</p>
          </div>
          <div className="bg-slate-800 p-3 rounded-2xl text-sky-400"><Users className="w-5 h-5" /></div>
        </div>

      </div>

      {/* Statistiques Graphiques RDC - Custom high-fidelity inline visual charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8" id="admin-charts-container">
        
        {/* Chart 1: Répartition des Ventes par Quartier */}
        <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-green-600" />
                Volume d'affaires par Quartier (Lubumbashi)
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Répartition du volume des ventes cumulées en USD</p>
            </div>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">Mise à jour en direct</span>
          </div>

          <div className="space-y-4">
            {['Golf', 'Centre-Ville', 'Kamalondo', 'Ruashi', 'Carrefour'].map((neighborhood) => {
              // Calculate neighborhood sales
              const neighborhoodOrders = orders.filter(o => o.neighborhood === neighborhood);
              const neighSumUSD = neighborhoodOrders.reduce((sum, o) => sum + o.totalUSD, 0);
              const maxVal = Math.max(...['Golf', 'Centre-Ville', 'Kamalondo', 'Ruashi', 'Carrefour'].map(n => 
                orders.filter(o => o.neighborhood === n).reduce((sum, o) => sum + o.totalUSD, 0)
              ), 1);
              const percentOfMax = (neighSumUSD / maxVal) * 100;
              const percentOfTotal = orders.reduce((sum, o) => sum + o.totalUSD, 0) > 0 
                ? (neighSumUSD / orders.reduce((sum, o) => sum + o.totalUSD, 0)) * 100 
                : 0;

              return (
                <div key={neighborhood} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-teal-500"></span>
                      {neighborhood}
                    </span>
                    <div className="text-right">
                      <span className="font-bold text-slate-900">${neighSumUSD.toFixed(2)} USD</span>
                      <span className="text-[10px] text-slate-400 ml-1.5">({percentOfTotal.toFixed(1)}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden flex">
                    <div 
                      className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full transition-all duration-1000"
                      style={{ width: `${Math.max(percentOfMax, 5)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>{neighborhoodOrders.length} Commande(s)</span>
                    <span>{(neighSumUSD * usdToCdfRate).toLocaleString()} FC</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Fiche de performance & Statut de la Flotte Moto */}
        <div className="bg-white rounded-3xl p-6 border border-slate-150 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Bike className="w-4 h-4 text-sky-500" />
                  Suivi de la Flotte Motorisée
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Statut opérationnel en temps réel des livreurs</p>
              </div>
              <span className="text-[10px] bg-sky-100 text-sky-800 font-bold px-2 py-0.5 rounded">Réseau Actif</span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center mb-6">
              <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-100">
                <span className="text-[10px] font-bold text-emerald-800 block">DISPONIBLES</span>
                <p className="text-lg font-black text-emerald-700 mt-1">{riders.filter(r => r.status === 'AVAILABLE').length}</p>
                <span className="text-[9px] text-emerald-600">Prêt au départ</span>
              </div>
              <div className="bg-amber-50 rounded-2xl p-3 border border-amber-100">
                <span className="text-[10px] font-bold text-amber-800 block">EN COURSE</span>
                <p className="text-lg font-black text-amber-700 mt-1">{riders.filter(r => r.status === 'DELIVERING').length}</p>
                <span className="text-[9px] text-amber-600">Sur l'asphalte</span>
              </div>
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <span className="text-[10px] font-bold text-slate-600 block">HORS LIGNE</span>
                <p className="text-lg font-black text-slate-700 mt-1">{riders.filter(r => r.status === 'OFFLINE').length}</p>
                <span className="text-[9px] text-slate-500">Motos au repos</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 border border-slate-800">
            <h4 className="text-xs font-bold text-teal-300 uppercase tracking-wider mb-2">Note d'efficacité moyenne</h4>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-black text-white">4.8 / 5.0 ★</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Basé sur les avis clients récoltés en direct</p>
              </div>
              <div className="text-right text-xs text-slate-400">
                <p>Temps moyen : <strong className="text-white">32 min</strong></p>
                <p className="mt-0.5">Fidélité client : <strong className="text-emerald-400">98.5%</strong></p>
              </div>
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Register New Restaurant form */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-5 md:p-6 border border-slate-150 shadow-sm space-y-4">
          <div className="border-b pb-3 mb-4">
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-500" />
              Agréer un Nouveau Restaurant
            </h3>
            <p className="text-xs text-slate-500 mt-1">Insérer de nouveaux partenaires sur le réseau de commande.</p>
          </div>

          <form onSubmit={handleCreateRestaurant} className="space-y-4 text-xs">
            {formSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-xl font-bold flex items-center gap-1.5 animate-bounce">
                <Check className="w-4.5 h-4.5 text-emerald-600" />
                <span>Enregistré avec succès ! Vos clients peuvent désormais le commander.</span>
              </div>
            )}

            {restaurantFormError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl font-bold flex items-center gap-2">
                <span>⚠️ {restaurantFormError}</span>
              </div>
            )}

            <div>
              <label className="text-slate-500 font-bold block mb-1">Nom du Restaurant *</label>
              <input
                id="admin-new-restaurant-name"
                type="text"
                required
                value={newRestName}
                onChange={(e) => setNewRestName(e.target.value)}
                placeholder="Ex: Le Fleuve Congo Buffets"
                className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="text-slate-500 font-bold block mb-1">Spécialité culinaire *</label>
              <input
                id="admin-new-restaurant-specialty"
                type="text"
                required
                value={newRestSpecialty}
                onChange={(e) => setNewRestSpecialty(e.target.value)}
                placeholder="Ex: Grillades, Moambe, Liboke"
                className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="text-slate-500 font-bold block mb-1">Description courte *</label>
              <textarea
                id="admin-new-restaurant-descr"
                rows={2}
                required
                value={newRestDesc}
                onChange={(e) => setNewRestDesc(e.target.value)}
                placeholder="Ex: Grillades typiques de viandes locales garnies aux piments et frites de plantain."
                className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-500 font-bold block mb-1">Ville de service</label>
                <select
                  id="admin-new-restaurant-city"
                  value={newRestCity}
                  onChange={(e) => setNewRestCity(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-205 rounded-xl px-2 py-2 text-xs"
                >
                  {DRY_CITIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-slate-500 font-bold block mb-1">Frais Livr ($ USD)</label>
                <input
                  id="admin-new-restaurant-fee"
                  type="number"
                  step="0.5"
                  value={newRestFee}
                  onChange={(e) => setNewRestFee(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-500 font-bold block mb-1">Quartiers desservis (Séparés par virgules)</label>
              <input
                id="admin-new-restaurant-neighborhoods"
                type="text"
                value={newRestNeighborhoods}
                onChange={(e) => setNewRestNeighborhoods(e.target.value)}
                placeholder="Ex: Gombe, Limete, Ma Campagne"
                className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-2.5 rounded-xl text-xs transition cursor-pointer"
            >
              Créer & Activer Partenaire
            </button>
          </form>

          {/* Active Restaurants List Registry */}
          <div className="pt-4 border-t border-slate-100">
            <h4 className="font-bold text-[11px] text-slate-400 uppercase tracking-wider mb-2">Filières Enregistrées ({restaurants.length})</h4>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {restaurants.map((res) => (
                <div key={res.id} className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 flex flex-col gap-1.5 text-xs">
                  <div className="flex justify-between items-start gap-1.5">
                    <div>
                      <p className="font-bold text-slate-800">{res.name}</p>
                      <p className="text-[10px] text-slate-400">{res.specialty}</p>
                    </div>
                    <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0">ID: {res.id}</span>
                  </div>
                  <div className="flex justify-between items-center mt-1 border-t border-slate-100/60 pt-1.5 gap-1.5">
                    {res.password ? (
                      <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[9px] font-medium flex items-center gap-1">
                        <Key className="w-2.5 h-2.5 text-emerald-600" /> Mot de passe actif
                      </span>
                    ) : (
                      <span className="bg-amber-100 text-amber-850 px-1.5 py-0.5 rounded text-[9px] font-medium animate-pulse flex items-center gap-1">
                        <RefreshCw className="w-2.5 h-2.5 text-amber-600 animate-spin" /> Attente 1ère login
                      </span>
                    )}
                    
                    {res.password && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Voulez-vous réinitialiser le mot de passe de "${res.name}" ?`)) {
                            onResetRestaurantPassword(res.id);
                          }
                        }}
                        className="text-[9px] text-rose-600 hover:text-rose-800 bg-rose-50/50 hover:bg-rose-50 border border-rose-100 rounded px-1.5 py-0.5 transition font-semibold cursor-pointer"
                      >
                        Réinitialiser
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Heavy reset option */}
          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={() => {
                if (window.confirm("Voulez-vous réinitialiser toutes les données de la démo (commandes et restaurants par défaut) ?")) {
                  onResetDemoData();
                }
              }}
              className="w-full border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold py-2 rounded-xl text-[10px]"
            >
              Réinitialiser la Démo
            </button>
          </div>
        </div>

        {/* Right Column: Active Dispatch Logs + Riders Directory */}
        <div className="lg:col-span-8 space-y-6">
          {/* Active Orders master table */}
          <div className="bg-white rounded-3xl p-5 border border-slate-150 shadow-sm space-y-4">
            <div className="border-b pb-3 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Journal Central des transactions (#FF-LOGS)</h3>
                <p className="text-xs text-slate-500">Vue globale des requêtes clients transitant sur le serveur de dispatch.</p>
              </div>
              <span className="h-2.5 w-2.5 bg-emerald-500 rounded-full animate-ping"></span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                    <th className="p-3">Ref Commande</th>
                    <th className="p-3">Restaurant</th>
                    <th className="p-3">Client (Quartier)</th>
                    <th className="p-3">Total (Dual Core)</th>
                    <th className="p-3">Moyen Pmt</th>
                    <th className="p-3">Statut Process</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono font-bold text-slate-800">#FF-{o.id.split('-').pop()}</td>
                      <td className="p-3 font-semibold text-slate-700">{o.restaurantName}</td>
                      <td className="p-3">
                        <p className="font-bold text-slate-800">{o.clientName}</p>
                        <p className="text-[10px] text-slate-400">{o.neighborhood} ({o.city})</p>
                      </td>
                      <td className="p-3 font-mono">
                        <p className="font-bold text-teal-600">${o.totalUSD.toFixed(2)}</p>
                        <p className="text-[9px] text-slate-400">({o.totalCDF.toLocaleString()} FC)</p>
                      </td>
                      <td className="p-3">
                        <span className="bg-slate-100 font-black px-1.5 py-0.5 rounded text-[9px] text-slate-700">{o.paymentMethod}</span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full font-black text-[9px] tracking-wider uppercase ${
                          o.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' :
                          o.status === 'CANCELLED' ? 'bg-rose-100 text-rose-800' :
                          o.status === 'PENDING' ? 'bg-amber-100 text-amber-800 animate-pulse' : 'bg-sky-100 text-sky-800'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Riders platform list registry */}
          <div className="bg-white rounded-3xl p-5 border border-slate-150 shadow-sm space-y-4">
            <div className="border-b pb-3 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Gestion de la Flotte de Livreurs</h3>
                <p className="text-xs text-slate-500">Recruter et administrer les coursiers moto actifs pour la livraison FoodFast.</p>
              </div>
              <span className="text-[10px] uppercase font-black bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">FLOTTE ACTIVE</span>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Riders list registry (Left 2 columns) */}
              <div className="lg:col-span-2 space-y-3">
                <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Cavaliers inscrits ({riders.length})</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {riders.map((r) => (
                    <div key={r.id} className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition">
                      <div className="flex items-center gap-3">
                        <div className="bg-sky-50 text-sky-600 p-2.5 rounded-xl">
                          <Bike className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-slate-800">{r.name}</p>
                            <span className="text-amber-500 text-[11px] font-black">★ {r.rating}</span>
                          </div>
                          <p className="text-slate-400 text-[10px]">Véhicule : {r.vehicle} • Contact : {r.phone}</p>
                          
                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <span className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold">ID: {r.id}</span>
                            {r.password ? (
                              <span className="bg-emerald-100/80 text-emerald-850 px-1.5 py-0.5 rounded text-[9px] font-semibold flex items-center gap-1">
                                <Key className="w-2.5 h-2.5" /> MDP Configuré
                              </span>
                            ) : (
                              <span className="bg-amber-100/80 text-amber-900 px-1.5 py-0.5 rounded text-[9px] font-semibold animate-pulse flex items-center gap-1">
                                <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Attente 1er login
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-2 border-t sm:border-t-0 border-slate-100/60 pt-2 sm:pt-0 shrink-0">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                          r.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-800' :
                          r.status === 'DELIVERING' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-500'
                        }`}>
                          {r.status === 'AVAILABLE' ? 'DISPO' : r.status === 'DELIVERING' ? 'EN COURSE' : 'OFFLINE'}
                        </span>
                        
                        {r.password && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Voulez-vous réinitialiser le mot de passe de "${r.name}" ?`)) {
                                onResetRiderPassword(r.id);
                              }
                            }}
                            className="text-[9px] text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-100 rounded px-1.5 py-0.5 transition font-black cursor-pointer"
                          >
                            Reset MDP
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recruitment form (Right column) */}
              <div className="lg:col-span-1 bg-slate-50/50 hover:bg-slate-50/80 border border-slate-100 p-4 rounded-2xl space-y-3.5">
                <div>
                  <h4 className="font-extrabold text-xs text-slate-800 flex items-center gap-1 uppercase tracking-wider">
                    <Plus className="w-3.5 h-3.5 text-sky-650" />
                    Enregistrer un Livreur
                  </h4>
                  <p className="text-[10px] text-slate-400 leading-normal">Intégrer immédiatement un nouveau motard sur la plateforme FoodFast Lushi.</p>
                </div>

                <form onSubmit={handleCreateRider} className="space-y-3 text-xs">
                  {riderFormSuccess && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-2.5 rounded-xl font-bold flex items-center gap-1.5 animate-bounce">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Nouveau coursier recruté !</span>
                    </div>
                  )}

                  {riderFormError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 p-2.5 rounded-xl font-bold flex items-center gap-1.5">
                      <span>⚠️ {riderFormError}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-slate-500 font-bold block mb-1">Nom & Prénom *</label>
                    <input
                      type="text"
                      required
                      value={newRiderName}
                      onChange={(e) => setNewRiderName(e.target.value)}
                      placeholder="Ex: Patient Kalonji"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-850 focus:outline-none focus:ring-1 focus:ring-sky-500 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-slate-500 font-bold block mb-1">Téléphone de contact *</label>
                    <input
                      type="tel"
                      required
                      value={newRiderPhone}
                      onChange={(e) => setNewRiderPhone(e.target.value)}
                      placeholder="Ex: +243 891 234 567"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-850 focus:outline-none focus:ring-1 focus:ring-sky-500 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-slate-500 font-bold block mb-1">Moyen de locomotion</label>
                    <select
                      value={newRiderVehicle}
                      onChange={(e) => setNewRiderVehicle(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-xs text-slate-850 text-slate-800"
                    >
                      <option value="Moto">Moto de route</option>
                      <option value="Vélo">Vélo cargo</option>
                      <option value="Trottinette">Trottinette électrique</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-2 rounded-xl text-xs transition cursor-pointer"
                  >
                    Activer le Coursier
                  </button>
                </form>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
