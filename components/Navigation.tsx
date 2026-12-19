import React, { useState } from 'react';
import { Map, ListFilter, AlertTriangle, BarChart3, ShieldCheck, Globe, Settings, LogOut, UserRound, Flame, UploadCloud, Calculator, FileSpreadsheet, PenTool, History } from 'lucide-react';
import { pdrText } from '../lib/pdr/i18n';
import { Language, AppState } from '../types';
import { TRANSLATIONS } from '../constants';
import type { AuthUser } from '../lib/auth/session';
import { ApiUsageDashboard } from './Admin/ApiUsageDashboard';
import { canUploadAws } from '../lib/auth/session';
import {tr, useTr } from '../lib/i18n/uiText';

interface NavProps {
  state: AppState;
  onSetView: (view: AppState['view']) => void;
  onSetLang: (lang: Language) => void;
  onOpenReport: () => void;
  onOpenLayers: () => void;
  onOpenMapSettings?: () => void;
  isLayersOpen: boolean;
  onOpenFwiCalculations?: () => void;
  isFwiCalculationsOpen?: boolean;
  user: AuthUser;
  canViewReports: boolean;
  canViewHistory?: boolean;
  canCreateReports: boolean;
  canViewLayers: boolean;
  canViewFireMonitoring?: boolean;
  canViewPdr?: boolean;
  canViewUsers?: boolean;
  canViewGeoEditor?: boolean;
  onLogout: () => void;
}

export const Navigation: React.FC<NavProps> = ({
  state,
  onSetView,
  onSetLang,
  onOpenReport,
  onOpenLayers,
  onOpenMapSettings,
  isLayersOpen,
  onOpenFwiCalculations,
  isFwiCalculationsOpen = false,
  user,
  canViewReports,
  canViewHistory = false,
  canCreateReports,
  canViewLayers,
  canViewFireMonitoring = false,
  canViewPdr = false,
  canViewUsers = false,
  canViewGeoEditor = false,
  onLogout,
}) => {
  const tr = useTr();
  const t = TRANSLATIONS[state.language];
  const languages = Object.values(Language);
  const activeLanguageIndex = languages.indexOf(state.language);
  const nextLanguage = languages[(activeLanguageIndex + 1) % languages.length];
  const [showApiUsage, setShowApiUsage] = useState(false);
  const isSuperAdmin = user.role?.slug === 'super-admin';

  const NavItem = ({ icon: Icon, label, id, onClick, color = "text-slate-400" }: any) => {
  const tr = useTr();
    const isActive = id === 'layers' ? isLayersOpen : id === 'fwi-calculations' ? isFwiCalculationsOpen : state.view === id && !onClick;
    return (
      <button
        onClick={() => onClick ? onClick() : onSetView(id)}
        aria-label={typeof label === 'string' ? tr(label) : undefined}
        aria-current={id === 'history' && isActive ? 'page' : undefined}
        className={`group relative flex items-center w-full h-10 transition-all duration-150 ${isActive
            ? 'bg-blue-600/10 text-blue-400'
            : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'}`}
      >
        {isActive && (
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-sm" />
        )}
        <div className="flex items-center justify-center min-w-[56px]">
          <Icon size={18} strokeWidth={isActive ? 2.5 : 2} className={isActive ? "text-blue-500" : color} />
        </div>
        <span className="pointer-events-none absolute left-14 z-[5001] whitespace-nowrap rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white opacity-0 shadow-xl transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:translate-x-1 group-focus-visible:opacity-100">
          {tr(label)}
        </span>
      </button>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex w-14 flex-col bg-slate-900 border-r border-slate-800 h-screen fixed left-0 top-0 z-[4000] shadow-2xl">
        {/* Brand Area */}
        <div className="group relative flex h-14 items-center justify-center border-b border-slate-800/50">
          <div className="h-8 w-8 bg-blue-600 rounded flex items-center justify-center shadow-lg shadow-blue-900/20">
            <ShieldCheck className="text-white" size={18} />
          </div>
          <div className="pointer-events-none absolute left-14 z-[5001] whitespace-nowrap rounded border border-slate-700 bg-slate-800 px-2 py-1 opacity-0 shadow-xl transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-100">
            <div className="text-[10px] font-bold uppercase tracking-wider text-white">{t.appName}</div>
            <div className="text-[9px] font-bold uppercase tracking-widest leading-none text-slate-500">CORE v4.2</div>
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 py-4 flex flex-col gap-1">
          <NavItem icon={Map} label={t.map} id="map" />
          {canViewFireMonitoring && <NavItem icon={Flame} label={"Fire monitoring"} id="fires" color="text-orange-500" />}
          {canViewPdr && <NavItem icon={FileSpreadsheet} label={pdrText(state.language).module} id="pdr" color="text-amber-500" />}
          {canViewReports && <NavItem icon={BarChart3} label={t.stats} id="stats" />}
          {canViewHistory && <NavItem icon={History} label="History" id="history" />}
          {canViewLayers && <NavItem icon={ListFilter} label={t.layers} id="layers" onClick={onOpenLayers} />}
          {canViewGeoEditor && <NavItem icon={PenTool} label={"Geoeditor"} id="geoeditor" color="text-pink-500" />}
          {isSuperAdmin && onOpenFwiCalculations && <NavItem icon={Calculator} label={tr("FWI calculations")} id="fwi-calculations" onClick={onOpenFwiCalculations} />}
          {canUploadAws(user) && <NavItem icon={UploadCloud} label={"Upload AWS data"} id="aws-upload" />}

          <div className="my-2 border-t border-slate-800/30 mx-2" />

          {canCreateReports && (
            <NavItem
              icon={AlertTriangle}
              label={t.reportIncident}
              onClick={onOpenReport}
              color="text-red-500"
            />
          )}
        </div>

        {/* Bottom Actions */}
        <div className="border-t border-slate-800/50 bg-slate-900/50">
           <div className="py-2">
             <NavItem
               icon={Globe}
               label={`${t.activeLanguage}: ${state.language.toUpperCase()}`}
               onClick={() => onSetLang(nextLanguage)}
             />
             {onOpenMapSettings && <NavItem icon={Settings} label={tr('Map settings')} onClick={onOpenMapSettings} />}
             <NavItem icon={ShieldCheck} label={t.system} id="admin" onClick={canViewUsers ? undefined : () => {}} />
             <NavItem icon={UserRound} label={`${user.username} · ${user.role?.name || "No role"}${isSuperAdmin ? " · " + tr("API usage") : ''}`} onClick={() => isSuperAdmin && setShowApiUsage(true)} />
             <NavItem icon={LogOut} label={"Sign out"} onClick={onLogout} color="text-red-400" />
           </div>
        </div>
      </nav>

      {/* Mobile bottom navigation */}
      <nav className={`md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 grid ${canViewHistory ? 'grid-cols-6' : 'grid-cols-5'} items-center p-2 pb-[max(1rem,env(safe-area-inset-bottom))] z-[5000] shadow-[0_-10px_40px_rgba(0,0,0,0.8)]`}>
        <button
          onClick={() => onSetView('map')}
          className={`flex flex-col items-center justify-center gap-1 transition-colors w-full ${state.view === 'map' ? 'text-blue-500' : 'text-slate-500'}`}
        >
          <Map size={20} />
          <span className="text-[10px] font-bold uppercase tracking-widest truncate w-full text-center px-1">{t.map}</span>
        </button>
        {canViewFireMonitoring ? (
          <button
            type="button"
            onClick={() => onSetView('fires')}
            aria-label={tr('Fire monitoring')}
            className={`flex w-full flex-col items-center justify-center gap-1 transition-colors ${state.view === 'fires' ? 'text-orange-500' : 'text-slate-500'}`}
          >
            <Flame size={20} /><span className="w-full truncate px-1 text-center text-[10px] font-bold uppercase tracking-widest">{tr('Fires')}</span>
          </button>
        ) : <span />}

        {/* Middle action */}
        <div className="flex justify-center w-full">
          {canCreateReports && (
            <button
              onClick={onOpenReport}
              className="bg-red-600 w-14 h-14 rounded-full -mt-10 shadow-2xl text-white border-4 border-slate-900 flex items-center justify-center active:scale-90 transition-transform"
              title={t.reportIncident}
              aria-label={t.reportIncident}
            >
              <AlertTriangle size={26} fill="currentColor" />
            </button>
          )}
        </div>

        {canViewReports ? (
          <button
            onClick={() => onSetView('stats')}
            className={`flex flex-col items-center justify-center gap-1 transition-colors w-full ${state.view === 'stats' ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <BarChart3 size={20} />
            <span className="text-[10px] font-bold uppercase tracking-widest truncate w-full text-center px-1">{t.stats}</span>
          </button>
        ) : <span />}
        {canViewHistory && <button
          type="button"
          onClick={() => onSetView('history')}
          aria-label={tr('History')}
          aria-current={state.view === 'history' ? 'page' : undefined}
          className={`flex w-full flex-col items-center justify-center gap-1 transition-colors ${state.view === 'history' ? 'text-blue-500' : 'text-slate-500'}`}
        >
          <History size={20} />
          <span className="w-full truncate px-1 text-center text-[10px] font-bold uppercase">{tr('History')}</span>
        </button>}
        {canViewLayers ? (
          <button
            onClick={onOpenLayers}
            className={`flex flex-col items-center justify-center gap-1 transition-colors w-full ${isLayersOpen ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <ListFilter size={20} />
            <span className="text-[10px] font-bold uppercase tracking-widest truncate w-full text-center px-1">{t.layers}</span>
          </button>
        ) : <span />}
      </nav>

      <button
        type="button"
        onClick={onLogout}
        className="fixed left-3 top-[calc(env(safe-area-inset-top)+0.75rem)] z-[5000] flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900/95 text-slate-300 shadow-xl md:hidden"
        title={tr("Sign out {0}", [user.username])}
        aria-label={tr("Sign out {0}", [user.username])}
      >
        <LogOut size={14} className="text-red-400" />
      </button>
      {onOpenMapSettings && <button type="button" onClick={onOpenMapSettings}
        className="fixed left-3 top-[calc(env(safe-area-inset-top)+3.25rem)] z-[5000] flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900/95 text-slate-300 shadow-xl md:hidden"
        aria-label={tr('Map settings')} title={tr('Map settings')}>
        <Settings size={16} />
      </button>}
      {showApiUsage && isSuperAdmin && <ApiUsageDashboard onClose={() => setShowApiUsage(false)} />}
    </>
  );
};
