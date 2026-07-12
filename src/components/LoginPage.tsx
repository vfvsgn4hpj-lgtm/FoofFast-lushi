import React, { useState } from 'react';
import { ActiveRole, Restaurant, Rider } from '../types';
import { 
  Bike, 
  ChefHat, 
  ShieldAlert, 
  Smartphone, 
  Lock, 
  MapPin, 
  Check, 
  Sparkles, 
  HelpCircle,
  TrendingUp,
  Globe,
  User,
  LogIn,
  ShieldCheck,
  CheckCircle,
  Search,
  ShoppingCart,
  ClipboardList,
  House,
  Menu,
  Bell,
  Settings,
  LogOut,
  Phone,
  Mail,
  Clock
} from 'lucide-react';

interface LoginPageProps {
  restaurants: Restaurant[];
  riders: Rider[];
  onLoginSuccess: (
    role: ActiveRole, 
    details: {
      name?: string;
      phone?: string;
      city?: 'Lubumbashi';
      restaurantId?: string;
      riderId?: string;
    }
  ) => void;
  onSetRestaurantPassword: (restaurantId: string, password: string) => void;
  onSetRiderPassword: (riderId: string, password: string) => void;
}

export default function LoginPage({ 
  restaurants, 
  riders, 
  onLoginSuccess,
  onSetRestaurantPassword,
  onSetRiderPassword
}: LoginPageProps) {
  const [selectedTab, setSelectedTab] = useState<ActiveRole>('CLIENT');
  const [isProPortal, setIsProPortal] = useState(false);
  
  // Client Form state
  const [clientName, setClientName] = useState('');
  const [clientLoginMethod, setClientLoginMethod] = useState<'PHONE' | 'EMAIL'>('PHONE');
  const [clientPhone, setClientPhone] = useState('');
  const [phonePrefix, setPhonePrefix] = useState('+243 81'); // Vodacom
  const [clientEmail, setClientEmail] = useState('');
  const [clientPassword, setClientPassword] = useState('');
  const [clientCity, setClientCity] = useState<'Lubumbashi'>('Lubumbashi');
  
  // Restaurant Form state
  const [enteredRestId, setEnteredRestId] = useState('');
  const [restPassword, setRestPassword] = useState('');
  const [confirmRestPassword, setConfirmRestPassword] = useState('');
  
  // Rider Form state
  const [enteredRiderId, setEnteredRiderId] = useState('');
  const [riderPassword, setRiderPassword] = useState('');
  const [confirmRiderPassword, setConfirmRiderPassword] = useState('');

  // Admin Form state
  const [adminKey, setAdminKey] = useState('');

  // Universal Validation error
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Helper lists for prefix
  const phonePrefixes = [
    { value: '+243 81', operator: 'Vodacom (81)' },
    { value: '+243 82', operator: 'Vodacom (82)' },
    { value: '+243 84', operator: 'Orange (84)' },
    { value: '+243 85', operator: 'Orange (85)' },
    { value: '+243 89', operator: 'Airtel (89)' },
    { value: '+243 90', operator: 'Airtel (90)' },
    { value: '+243 97', operator: 'Airtel (97)' },
    { value: '+243 99', operator: 'Airtel (99)' },
  ];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (selectedTab === 'CLIENT') {
      if (!clientName.trim()) {
        setErrorMsg('Veuillez entrer votre nom complet pour la livraison.');
        return;
      }
      
      let contactInfo = '';
      if (clientLoginMethod === 'PHONE') {
        if (!clientPhone.trim() || clientPhone.length < 7) {
          setErrorMsg('Veuillez renseigner un numéro de téléphone valide à 7 chiffres (ex: 1234567).');
          return;
        }
        contactInfo = `${phonePrefix} ${clientPhone.replace(/\s+/g, '')}`;
      } else {
        if (!clientEmail.trim() || !clientEmail.includes('@')) {
          setErrorMsg('Veuillez renseigner une adresse email valide (ex: client@foodfast.cd).');
          return;
        }
        if (clientPassword.length < 4) {
          setErrorMsg('Le mot de passe de votre compte doit faire au moins 4 caractères.');
          return;
        }
        contactInfo = clientEmail.trim();
      }
      
      setSuccessMsg(`Connexion réussie ! Bienvenue chez FoodFast Lushi, M/Mme ${clientName}`);
      setTimeout(() => {
        onLoginSuccess('CLIENT', {
          name: clientName,
          phone: contactInfo,
          city: clientCity
        });
      }, 800);
    } 
    
    else if (selectedTab === 'RESTAURANT') {
      if (!enteredRestId.trim()) {
        setErrorMsg("Veuillez entrer l'identifiant unique de votre cuisine.");
        return;
      }

      const rest = restaurants.find(r => r.id.trim().toLowerCase() === enteredRestId.trim().toLowerCase());
      if (!rest) {
        setErrorMsg("Identifiant unique inconnu. Demandez d'abord à l'admin de créer votre filiale.");
        return;
      }

      const isFirstTime = !rest.password;

      if (isFirstTime) {
        if (!restPassword) {
          setErrorMsg("C'est votre première connexion ! Veuillez définir votre nouveau mot de passe de cuisine.");
          return;
        }
        if (restPassword.length < 4) {
          setErrorMsg("Le mot de passe de cuisine doit contenir au moins 4 caractères.");
          return;
        }
        if (restPassword !== confirmRestPassword) {
          setErrorMsg("Les deux mots de passe saisis ne correspondent pas.");
          return;
        }

        // Save password
        onSetRestaurantPassword(rest.id, restPassword);
        setSuccessMsg(`Succès ! Votre mot de passe est enregistré. Chef de ${rest.name}, vous êtes connecté.`);
        setTimeout(() => {
          onLoginSuccess('RESTAURANT', {
            restaurantId: rest.id
          });
        }, 800);
      } else {
        if (restPassword !== rest.password) {
          setErrorMsg("Mot de passe incorrect pour cette cuisine.");
          return;
        }

        setSuccessMsg(`Ravi de vous revoir ! Connexion réussie pour Chef de ${rest.name}.`);
        setTimeout(() => {
          onLoginSuccess('RESTAURANT', {
            restaurantId: rest.id
          });
        }, 800);
      }
    } 
    
    else if (selectedTab === 'LIVREUR') {
      if (!enteredRiderId.trim()) {
        setErrorMsg("Veuillez entrer votre identifiant unique de livreur.");
        return;
      }

      const rdr = riders.find(r => r.id.trim().toLowerCase() === enteredRiderId.trim().toLowerCase());
      if (!rdr) {
        setErrorMsg("Identifiant unique inconnu. Demandez d'abord à l'admin de vous enregistrer.");
        return;
      }

      const isFirstTime = !rdr.password;

      if (isFirstTime) {
        if (!riderPassword) {
          setErrorMsg("C'est votre première connexion ! Veuillez définir votre nouveau mot de passe coursier.");
          return;
        }
        if (riderPassword.length < 4) {
          setErrorMsg("Le mot de passe doit contenir au moins 4 caractères.");
          return;
        }
        if (riderPassword !== confirmRiderPassword) {
          setErrorMsg("Les deux mots de passe saisis ne correspondent pas.");
          return;
        }

        // Save password
        onSetRiderPassword(rdr.id, riderPassword);
        setSuccessMsg(`Succès ! Mot de passe enregistré. Bonne route, ${rdr.name} !`);
        setTimeout(() => {
          onLoginSuccess('LIVREUR', {
            riderId: rdr.id
          });
        }, 800);
      } else {
        if (riderPassword !== rdr.password) {
          setErrorMsg("Mot de passe incorrect.");
          return;
        }

        setSuccessMsg(`Ravi de vous revoir sur les routes, ${rdr.name} ! Connexion réussie.`);
        setTimeout(() => {
          onLoginSuccess('LIVREUR', {
            riderId: rdr.id
          });
        }, 800);
      }
    } 
    
    else if (selectedTab === 'ADMIN') {
      if (adminKey !== 'admin') {
        setErrorMsg('Clé administrative invalide (astuce : tapez "admin" pour la démonstration).');
        return;
      }

      setSuccessMsg('Authentification Super-Administrateur approuvée !');
      setTimeout(() => {
        onLoginSuccess('ADMIN', {});
      }, 800);
    }
  };

  const handleQuickDemoCheck = (role: ActiveRole) => {
    setErrorMsg(null);
    if (role === 'CLIENT') {
      onLoginSuccess('CLIENT', {
        name: 'Merveille Tshimanga',
        phone: '+243 818 203 104',
        city: 'Lubumbashi'
      });
    } else if (role === 'RESTAURANT') {
      onLoginSuccess('RESTAURANT', {
        restaurantId: restaurants[0]?.id || 'rest-1'
      });
    } else if (role === 'LIVREUR') {
      onLoginSuccess('LIVREUR', {
        riderId: riders[0]?.id || 'rider-1'
      });
    } else if (role === 'ADMIN') {
      onLoginSuccess('ADMIN', {});
    }
  };

  return (
    <div className="max-w-md mx-auto my-12" id="login-container">
      {/* App brand intro */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3.5 bg-green-600 rounded-3xl shadow-2xl shadow-green-500/20 text-white mb-3 animate-float">
          <Bike className="w-8 h-8 stroke-[2.5]" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 font-sans">
          {isProPortal ? (
            <>PORTAIL <span className="text-green-600">PRO</span></>
          ) : (
            <>FOOD<span className="text-green-600">FAST</span> LUSHI</>
          )}
        </h1>
        <p className="text-xs text-slate-500 font-medium mt-1">
          {isProPortal 
            ? "Espace de gestion réservé aux Établissements & Livreurs de Lubumbashi"
            : "Le Deliveroo Lushois • Fièrement Katangais"
          }
        </p>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden" id="login-card">
        {/* Navigation Tabs */}
        {isProPortal ? (
          <div className="grid grid-cols-3 bg-slate-50 p-1.5 gap-1 border-b border-slate-100" id="login-tabs">
            <button
              type="button"
              onClick={() => { setSelectedTab('RESTAURANT'); setErrorMsg(null); }}
              className={`py-2.5 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 cursor-pointer ${
                selectedTab === 'RESTAURANT' 
                  ? 'bg-white text-green-600 shadow-sm border border-slate-100' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <ChefHat className="w-4 h-4" />
              <span>Cuisine</span>
            </button>
            <button
              type="button"
              onClick={() => { setSelectedTab('LIVREUR'); setErrorMsg(null); }}
              className={`py-2.5 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 cursor-pointer ${
                selectedTab === 'LIVREUR' 
                  ? 'bg-white text-green-600 shadow-sm border border-slate-100' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>Moto</span>
            </button>
            <button
              type="button"
              onClick={() => { setSelectedTab('ADMIN'); setErrorMsg(null); }}
              className={`py-2.5 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 cursor-pointer ${
                selectedTab === 'ADMIN' 
                  ? 'bg-white text-green-600 shadow-sm border border-slate-100' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Admin</span>
            </button>
          </div>
        ) : null}

        {/* Info panel alert banner for default hint parameters */}
        <div className="bg-slate-900 text-slate-300 p-4 px-5 text-xs leading-relaxed border-b border-slate-800" id="login-helper-banner">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
            <div className="space-y-2 w-full">
              {!isProPortal ? (
                <p className="font-medium text-slate-200">
                  Entrez vos coordonnées pour commander ! Vos plats favoris de Lubumbashi vous attendent !
                </p>
              ) : (
                <p className="font-medium text-slate-200">
                  Espace réservé aux professionnels (Restaurants partenaires, Coursiers et Administration).
                </p>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleLoginSubmit} className="p-6 md:p-8 space-y-5" id="login-form">
          {/* Error / Success feedback blocks */}
          {errorMsg && (
            <div className="bg-rose-50 text-rose-800 border-l-4 border-rose-500 p-3 rounded-lg text-xs font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 p-3 rounded-lg text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form fields depending on current Tab selection */}
          {selectedTab === 'CLIENT' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                  Nom Complet
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Merveille Kabamba / Jean-Paul"
                    className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
                  />
                </div>
              </div>

              {/* Toggle for login method */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                  Méthode d'Identification
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl" id="client-login-toggle">
                  <button
                    type="button"
                    onClick={() => setClientLoginMethod('PHONE')}
                    className={`py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      clientLoginMethod === 'PHONE'
                        ? 'bg-green-600 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Téléphone</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setClientLoginMethod('EMAIL')}
                    className={`py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      clientLoginMethod === 'EMAIL'
                        ? 'bg-green-600 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </button>
                </div>
              </div>

              {clientLoginMethod === 'PHONE' ? (
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-1">
                    <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                      Réseau
                    </label>
                    <select
                      value={phonePrefix}
                      onChange={(e) => setPhonePrefix(e.target.value)}
                      className="w-full text-xs py-2.5 px-2 rounded-xl border border-slate-200 outline-none bg-white focus:border-green-600 font-bold"
                    >
                      {phonePrefixes.map((p) => (
                        <option key={p.value} value={p.value}>{p.value}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                      Numéro de Téléphone
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <Smartphone className="w-3.5 h-3.5" />
                      </span>
                      <input
                        type="tel"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="e.g. 1122334"
                        maxLength={7}
                        className="w-full text-sm pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition font-mono tracking-widest font-bold"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                      Adresse Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="exemple@foodfast.cd"
                        className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                      Mot de passe (Simulé)
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="password"
                        value={clientPassword}
                        onChange={(e) => setClientPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                  Ville d'Opération (Zone Exclusive)
                </label>
                <div className="py-3 px-4 rounded-xl border border-green-500 bg-green-50/40 text-green-900 font-extrabold text-sm flex items-center justify-between" id="lushi-exclusive-badge">
                  <span className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-green-600 animate-bounce" />
                    <span>Lubumbashi (FoodFast Lushi)</span>
                  </span>
                  <span className="text-[10px] bg-green-600 text-white font-black px-2 py-0.5 rounded uppercase">Actif</span>
                </div>
              </div>
            </div>
          )}

          {selectedTab === 'RESTAURANT' && (() => {
            const currentRest = restaurants.find(r => r.id.trim().toLowerCase() === enteredRestId.trim().toLowerCase());
            const isFirstTime = currentRest && !currentRest.password;
            
            return (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                    Identifiant Unique Restaurant
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={enteredRestId}
                      onChange={(e) => setEnteredRestId(e.target.value)}
                      placeholder="Ex: rest-1, rest-2..."
                      className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition font-mono"
                    />
                  </div>
                  
                  {/* Demo Helper list of valid IDs */}
                  <div className="mt-2 p-2 bg-green-50 rounded-lg border border-green-150 text-[10px] text-green-800">
                    <span className="font-bold">Astuce démo :</span> Cliquez sur un ID pour le pré-remplir :
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {restaurants.map(r => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setEnteredRestId(r.id)}
                          className="bg-white hover:bg-green-100 border border-green-200 px-1.5 py-0.5 rounded font-mono font-bold transition cursor-pointer"
                        >
                          {r.id} ({r.name.split(' ')[0]})
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {currentRest && (
                  <div className={`p-2.5 rounded-xl text-[11px] leading-relaxed flex items-start gap-1.5 ${
                    isFirstTime ? 'bg-amber-50 text-amber-900 border border-amber-150 animate-pulse' : 'bg-green-50 text-green-900 border border-green-150'
                  }`}>
                    {isFirstTime ? <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" /> : <CheckCircle className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5" />}
                    <div>
                      <strong>{isFirstTime ? 'Première connexion !' : 'Identifiant valide.'}</strong>{' '}
                      {isFirstTime 
                        ? 'Créez votre mot de passe pour cet identifiant ci-dessous.' 
                        : 'Entrez le mot de passe de cette cuisine pour continuer.'}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                    {isFirstTime ? 'Définir un Mot de Passe *' : 'Mot de passe de Cuisine *'}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="password"
                      value={restPassword}
                      onChange={(e) => setRestPassword(e.target.value)}
                      placeholder={isFirstTime ? "Créez votre mot de passe (min 4 car.)" : "••••••••"}
                      className="w-full text-sm pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
                    />
                  </div>
                </div>

                {isFirstTime && (
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                      Confirmer le Mot de Passe *
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                      <input
                        type="password"
                        value={confirmRestPassword}
                        onChange={(e) => setConfirmRestPassword(e.target.value)}
                        placeholder="Confirmez le mot de passe"
                        className="w-full text-sm pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {selectedTab === 'LIVREUR' && (() => {
            const currentRider = riders.find(r => r.id.trim().toLowerCase() === enteredRiderId.trim().toLowerCase());
            const isFirstTime = currentRider && !currentRider.password;
            
            return (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                    Identifiant Unique Livreur
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={enteredRiderId}
                      onChange={(e) => setEnteredRiderId(e.target.value)}
                      placeholder="Ex: rider-1, rider-2..."
                      className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition font-mono"
                    />
                  </div>
                  
                  {/* Demo Helper list of valid IDs */}
                  <div className="mt-2 p-2 bg-green-50 rounded-lg border border-green-150 text-[10px] text-green-800">
                    <span className="font-bold">Astuce démo :</span> Cliquez sur un ID pour le pré-remplir :
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {riders.map(r => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setEnteredRiderId(r.id)}
                          className="bg-white hover:bg-green-100 border border-green-200 px-1.5 py-0.5 rounded font-mono font-bold transition cursor-pointer"
                        >
                          {r.id} ({r.name.split(' ')[0]})
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {currentRider && (
                  <div className={`p-2.5 rounded-xl text-[11px] leading-relaxed flex items-start gap-1.5 ${
                    isFirstTime ? 'bg-amber-50 text-amber-900 border border-amber-150 animate-pulse' : 'bg-green-50 text-green-900 border border-green-150'
                  }`}>
                    {isFirstTime ? <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" /> : <CheckCircle className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5" />}
                    <div>
                      <strong>{isFirstTime ? 'Première connexion !' : 'Identifiant valide.'}</strong>{' '}
                      {isFirstTime 
                        ? 'Créez votre mot de passe pour cet identifiant ci-dessous.' 
                        : 'Entrez votre mot de passe coursier pour continuer.'}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                    {isFirstTime ? 'Définir un Mot de Passe *' : 'Mot de passe *'}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="password"
                      value={riderPassword}
                      onChange={(e) => setRiderPassword(e.target.value)}
                      placeholder={isFirstTime ? "Créez votre mot de passe (min 4 car.)" : "••••••••"}
                      className="w-full text-sm pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
                    />
                  </div>
                </div>

                {isFirstTime && (
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600 mb-1.5">
                      Confirmer le Mot de Passe *
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                      <input
                        type="password"
                        value={confirmRiderPassword}
                        onChange={(e) => setConfirmRiderPassword(e.target.value)}
                        placeholder="Confirmez le mot de passe"
                        className="w-full text-sm pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {selectedTab === 'ADMIN' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5">
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-600">
                    Clé de sécurité Super-Admin
                  </label>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="password"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    placeholder="Mot de passe confidentiel"
                    className="w-full text-sm pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition font-mono tracking-widest"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer bg-green-600 hover:bg-green-700 hover:opacity-95"
          >
            <span>
              {selectedTab === 'CLIENT' ? 'Se connecter et Commander' : 'Se connecter à mon espace'}
            </span>
            <Check className="w-4 h-4 shrink-0 stroke-[2.5]" />
          </button>
        </form>


      </div>

      {/* Portal toggle link */}
      <div className="text-center mt-4">
        {!isProPortal ? (
          <button
            type="button"
            onClick={() => {
              setIsProPortal(true);
              setSelectedTab('RESTAURANT');
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs text-green-600 hover:text-green-700 font-bold bg-green-50 px-3.5 py-2.5 rounded-2xl border border-green-100 transition hover:scale-102 cursor-pointer shadow-xs"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Espace Professionnel (Cuisine, Moto, Admin)</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsProPortal(false);
              setSelectedTab('CLIENT');
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-800 font-bold bg-slate-100 px-3.5 py-2.5 rounded-2xl border border-slate-200 transition hover:scale-102 cursor-pointer shadow-xs"
          >
            <span>Retour à la Connexion Client</span>
          </button>
        )}
      </div>



      {/* Info helper specs */}
      <div className="text-center mt-5 text-[10px] text-slate-400 space-y-1">
        <p className="flex items-center justify-center gap-1">
          <Globe className="w-3 h-3 text-green-500" />
          <span>Réseaux pris en charge : M-Pesa, Orange Money, Airtel Money</span>
        </p>
        <p>Aide Technique : support@foodfast.cd • Lubumbashi - Fièrement Katangais</p>
      </div>
    </div>
  );
}
