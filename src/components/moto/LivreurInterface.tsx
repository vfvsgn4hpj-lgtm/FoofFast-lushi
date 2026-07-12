import React, { useState, useMemo } from 'react';
import { Rider, Order, OrderStatus } from '../../types';
import { CONGO_USD_RATE } from '../../data/mockData';
import { 
  Bike, User, ShieldCheck, MapPin, Phone, DollarSign,
  Clock, CheckSquare, Crosshair, ArrowRight, Play, CheckCircle, ClipboardList
} from 'lucide-react';

interface LivreurInterfaceProps {
  riders: Rider[];
  orders: Order[];
  onClaimOrder: (orderId: string, riderId: string, riderName: string) => void;
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onToggleRiderStatus: (riderId: string) => void;
  usdToCdfRate?: number;
}

export default function LivreurInterface({
  riders,
  orders,
  onClaimOrder,
  onUpdateOrderStatus,
  onToggleRiderStatus,
  usdToCdfRate = CONGO_USD_RATE
}: LivreurInterfaceProps) {
  // 1. Switch which rider dashboard we are viewing
  const [selectedRiderId, setSelectedRiderId] = useState<string>(riders[0]?.id || '');

  // Active operated rider object
  const currentRider = useMemo(() => {
    return riders.find(r => r.id === selectedRiderId) || riders[0] || null;
  }, [riders, selectedRiderId]);

  // 2. Active order coordinates assigned to this rider
  const riderActiveOrder = useMemo(() => {
    return orders.find(o => o.riderId === selectedRiderId && o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  }, [orders, selectedRiderId]);

  // 3. Unassigned orders that are packaged and waiting for a rider (READY_FOR_PICKUP)
  const availableOffers = useMemo(() => {
    return orders.filter(o => o.status === 'READY_FOR_PICKUP' && !o.riderId);
  }, [orders]);

  // 4. Compute delivery earnings for this rider (completed orders * restaurant delivery fee)
  const stats = useMemo(() => {
    const historicalCompleted = orders.filter(o => o.riderId === selectedRiderId && o.status === 'DELIVERED');
    
    // Sum the delivery fee of all these completed orders
    const earningsUSD = historicalCompleted.reduce((sum, o) => {
      // Find the base delivery cost or give default $2
      return sum + (o.totalUSD > 20 ? 3.00 : 2.00);
    }, 0);
    const earningsCDF = earningsUSD * usdToCdfRate;

    return {
      earningsUSD,
      earningsCDF,
      completedCount: historicalCompleted.length
    };
  }, [orders, selectedRiderId, usdToCdfRate]);

  if (!currentRider) {
    return (
      <div className="bg-white rounded-3xl p-10 select-none text-center max-w-lg mx-auto border border-slate-200 shadow-sm mt-12 space-y-4">
        <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center mx-auto mb-2">
          <Bike className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Aucun livreur disponible</h3>
        <p className="text-sm text-slate-500">
          Veuillez enregistrer un nouveau livreur depuis l'onglet <strong>Administrateur</strong> pour accéder à cette interface.
        </p>
      </div>
    );
  }

  return (
    <div className="text-slate-800" id="rider-view-root">
      {/* Rider selection dropdown block */}
      <div className="bg-white rounded-2xl p-4 md:p-6 mb-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-100">
        <div className="flex items-center gap-3">
          <div className="bg-sky-500 text-white p-3 rounded-xl">
            <Bike className="w-6 h-6" />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">LIVREUR EN SERVICE À PILOTER</label>
            <select
              id="rider-switcher-select"
              value={selectedRiderId}
              onChange={(e) => setSelectedRiderId(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-sm rounded-lg py-1 px-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 font-extrabold mt-0.5 text-slate-800"
            >
              {riders.map(r => (
                <option key={r.id} value={r.id}>{r.name} ({r.vehicle} - RDC)</option>
              ))}
            </select>
          </div>
        </div>

        {/* Operational shift status Toggle */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 font-semibold">Statut Service :</span>
          <button
            onClick={() => onToggleRiderStatus(selectedRiderId)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              currentRider.status === 'OFFLINE'
                ? 'bg-slate-150 text-slate-600 border border-slate-350'
                : 'bg-emerald-500 text-white font-extrabold shadow-md shadow-emerald-500/10'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${currentRider.status === 'OFFLINE' ? 'bg-red-500' : 'bg-white animate-pulse'}`}></span>
            <span>{currentRider.status === 'OFFLINE' ? 'HORS LIGNE (Pause)' : 'EN LIGNE (Disponible)'}</span>
          </button>
        </div>
      </div>

      {/* Grid of job operations & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: Active Delivery dashboard OR Claim map */}
        <div className="lg:col-span-8 space-y-6">
          
          {currentRider.status === 'OFFLINE' ? (
            <div className="bg-slate-50 border border-slate-250 rounded-2xl p-10 text-center space-y-3">
              <User className="w-12 h-12 text-slate-350 mx-auto" />
              <h3 className="font-bold text-slate-700 text-sm">Vous êtes déconnecté(e)</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">Activez votre shift de livraison en passant votre statut sur &quot;EN LIGNE&quot; ci-dessus pour accepter des tournées de cuisine.</p>
            </div>
          ) : riderActiveOrder ? (
            // Rider is in the process of delivering an active order
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6" id="rider-active-delivery-card2">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 gap-2">
                <div>
                  <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-black font-mono">MISSION EN COURS</span>
                  <h3 className="font-extrabold text-lg text-slate-900 mt-1">Livraison de chez <span className="text-sky-600">{riderActiveOrder.restaurantName}</span></h3>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Paiement :</p>
                  <span className="text-xs font-extrabold text-teal-600 uppercase bg-teal-50 px-2 py-0.5 rounded">
                    {riderActiveOrder.paymentMethod === 'CASH_ON_DELIVERY' ? 'En espèces (Collecter Cash)' : 'Payé via Mobile Money'}
                  </span>
                </div>
              </div>

              {/* Delivery info itinerary card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-slate-700">
                {/* Point A (Restaurant) */}
                <div className="space-y-2 border-r border-slate-200/60 pr-4">
                  <p className="text-[10px] text-amber-600 uppercase tracking-wider font-extrabold flex items-center gap-1">POINT DE DÉPART (RESTAURANT)</p>
                  <p className="font-extrabold text-slate-800 text-sm">{riderActiveOrder.restaurantName}</p>
                  <p className="text-slate-500">Quartier de préparation : {riderActiveOrder.neighborhood}</p>
                </div>

                {/* Point B (Client) */}
                <div className="space-y-2">
                  <p className="text-[10px] text-teal-600 uppercase tracking-wider font-extrabold flex items-center gap-1">POINT DE LIVRAISON (CLIENT)</p>
                  <p className="font-extrabold text-slate-800 text-sm">{riderActiveOrder.clientName}</p>
                  <p className="text-slate-500">{riderActiveOrder.addressDetails}</p>
                  <p className="text-slate-500 font-bold flex items-center gap-1 mt-1 text-sky-600">
                    <Phone className="w-3 h-3 text-slate-400" />
                    Appeler client : {riderActiveOrder.clientPhone}
                  </p>
                </div>
              </div>

              {/* Items checklist */}
              <div className="border border-slate-150 rounded-2xl p-4 bg-white/50 space-y-3">
                <h4 className="font-extrabold text-xs text-slate-700 tracking-wider uppercase">VÉRIFICATION COMMANDE À RÉCUPÉRER</h4>
                <div className="text-xs text-slate-600 space-y-1">
                  {riderActiveOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-50 p-2 rounded">
                      <span className="font-medium text-slate-800">{it.quantity}x {it.menuItem.name}</span>
                      <span className="text-[10px] bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded font-bold uppercase">{it.menuItem.category}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Billing / Collection total box */}
              <div className="bg-slate-900 text-white rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase uppercase">MONTANT À PERCEVOIR / CONFIRMER</p>
                  <h4 className="text-xl font-black text-amber-300 mt-1">${riderActiveOrder.totalUSD.toFixed(2)} USD</h4>
                  <p className="text-[10px] text-slate-400 font-mono">({riderActiveOrder.totalCDF.toLocaleString()} FC)</p>
                </div>
                
                <div className="text-right text-xs">
                  {riderActiveOrder.paymentMethod === 'CASH_ON_DELIVERY' ? (
                     <div className="bg-red-950/40 text-red-400 border border-red-900/60 p-2 rounded-lg font-bold">
                       COLLECTER CASH EN SÉCURITÉ
                     </div>
                  ) : (
                     <div className="bg-emerald-950/40 text-emerald-400 border border-emerald-900/60 p-2 rounded-lg font-bold">
                       PRÉ-PAYÉ (En cours de route)
                     </div>
                  )}
                </div>
              </div>

              {/* Interactive task steps triggers */}
              <div className="pt-2 border-t flex flex-col sm:flex-row gap-3">
                {riderActiveOrder.status === 'READY_FOR_PICKUP' ? (
                  <button
                    onClick={() => onUpdateOrderStatus(riderActiveOrder.id, 'DELIVERING')}
                    className="w-full bg-sky-500 hover:bg-sky-605 text-white font-black py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-sky-500/10"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    Valider : Colis récupéré au restaurant & En chemin
                  </button>
                ) : (
                  <button
                    onClick={() => onUpdateOrderStatus(riderActiveOrder.id, 'DELIVERED')}
                    className="w-full bg-teal-500 hover:bg-teal-605 text-white font-black py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-teal-500/10 animate-pulse"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Arrivé chez le client ! Valider la livraison accomplie
                  </button>
                )}
              </div>
            </div>
          ) : (
            // No active order - Show available deliveries radar list
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
                  <Crosshair className="w-5 h-5 text-sky-500 animate-pulse" />
                  Radar des commandes prêtes en cuisine ({availableOffers.length})
                </h3>
                <span className="text-xs text-slate-400">Mise à jour en temps réel</span>
              </div>

              {availableOffers.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl border text-center text-slate-400 text-xs">
                  Aucune commande n'est prête en cuisine pour l'instant. Les restaurants de Lubumbashi (Novohotel, Rocomas, etc.) sont en train de préparer. Dès qu'un plat est prêt, il s'affichera instantanément ici !
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableOffers.map(order => (
                    <div key={order.id} className="bg-white rounded-2xl p-5 border border-slate-205 shadow-xs flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-black font-mono">#FF-{order.id.split('-').pop()}</span>
                          <span className="text-xs text-sky-500 font-extrabold uppercase">Prêt à emporter</span>
                        </div>
                        
                        <h4 className="font-black text-slate-800 text-sm mt-3">{order.restaurantName}</h4>
                        <p className="text-xs text-slate-500 mt-1">Livrer dans le quartier : <strong>{order.neighborhood}</strong>, {order.city}</p>
                        
                        <div className="mt-3 text-xs text-slate-650 bg-slate-50 p-2.5 rounded border">
                          <p className="font-bold text-slate-800">Articles :</p>
                          <p className="text-[11px] truncate mt-0.5">
                            {order.items.map(it => `${it.quantity}x ${it.menuItem.name}`).join(', ')}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t flex justify-between items-center gap-4">
                        <div>
                          <p className="text-[9px] text-slate-450 uppercase font-black uppercase">Tarif course</p>
                          <p className="font-black text-sm text-slate-900">${order.totalUSD > 20 ? '3.00' : '2.00'} USD</p>
                        </div>

                        <button
                          onClick={() => onClaimOrder(order.id, currentRider.id, currentRider.name)}
                          className="bg-sky-505 hover:bg-sky-600 text-slate-900 font-extrabold text-[11px] py-2 px-3.5 rounded-xl transition flex items-center gap-1 shadow-sm cursor-pointer"
                        >
                          Accepter Tournée
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right column: Rider wallet and details metrics */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-lg border border-slate-800 space-y-4 text-xs">
            <h4 className="font-black text-sm tracking-wide uppercase text-slate-300">Portefeuille Livreur</h4>
            
            <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">GAINS DE LA JOURNÉE</span>
              <p className="text-3xl font-black text-emerald-400 mt-1">${stats.earningsUSD.toFixed(2)} USD</p>
              <p className="text-xs text-slate-400 font-mono mt-0.5">({stats.earningsCDF.toLocaleString()} FC)</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-850 p-3 rounded-xl border border-slate-800">
                <span className="text-[9px] text-slate-400 font-bold uppercase block">LIVRAISONS</span>
                <p className="text-sm font-extrabold text-slate-300 mt-1">{stats.completedCount}</p>
              </div>
              <div className="bg-slate-850 p-3 rounded-xl border border-slate-800">
                <span className="text-[9px] text-slate-400 font-bold uppercase block">ÉVALUATIONS</span>
                <p className="text-sm font-extrabold text-slate-300 mt-1">{currentRider.rating} / 5.0 ★</p>
              </div>
            </div>

            <div className="bg-slate-850 rounded-2xl p-3 border border-slate-800 flex gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-teal-400 flex-shrink-0" />
              <p className="text-[10px] text-slate-400 leading-normal">
                Les gains de livraison sont calculés sur un forfait de $2.00 par livraison de moins de $20, et $3.00 pour les commandes supérieures. Ces fonds sont directement commissionnés sur votre compte Mobile Money.
              </p>
            </div>
          </div>

          {/* Carnet de Recettes Virtuel */}
          <div className="bg-white rounded-3xl p-5 border border-slate-150 shadow-sm space-y-4 text-xs" id="rider-receipt-ledger">
            <div className="border-b pb-2">
              <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-green-600" />
                <span>Carnet de Recettes Virtuel</span>
              </h4>
              <p className="text-[10px] text-slate-500">Suivi des pourboires et frais d'essence estimés</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="space-y-0.5">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Pourboires Estimés</p>
                  <p className="font-black text-slate-800">${(stats.completedCount * 1.5).toFixed(2)} USD</p>
                </div>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">Client Généreux</span>
              </div>

              <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="space-y-0.5">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Frais d'Essence Estimés</p>
                  <p className="font-black text-rose-600">-${(stats.completedCount * 0.75).toFixed(2)} USD</p>
                </div>
                <span className="text-[10px] bg-rose-50 text-rose-800 px-2 py-0.5 rounded font-bold">Carburant Slalom</span>
              </div>

              <div className="border-t border-dashed pt-3 flex justify-between text-xs font-bold text-slate-800">
                <span>Revenu net estimé :</span>
                <span className="text-teal-600 font-extrabold">${(stats.earningsUSD + (stats.completedCount * 1.5) - (stats.completedCount * 0.75)).toFixed(2)} USD</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
