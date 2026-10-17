'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, 
  ShieldCheck, 
  Calendar, 
  ChevronRight 
} from 'lucide-react';

export default function SettingsPage() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 px-1">Général</p>
        <div className="ios-glass rounded-2xl divide-y divide-neutral-100 border-white/60 overflow-hidden">
          <SettingsItem icon={Bell} label="Notifications" value="Activées" />
          <SettingsItem icon={ShieldCheck} label="Sécurité" value="Face ID" />
          <SettingsItem icon={Calendar} label="Rappels" value="Mensuels" />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 px-1">Support</p>
        <div className="ios-glass rounded-2xl divide-y divide-neutral-100 border-white/60 overflow-hidden">
          <SettingsItem icon={ChevronRight} label="Centre d'aide" />
          <SettingsItem icon={ChevronRight} label="À propos" />
        </div>
      </div>
      
      <p className="text-center text-[8px] font-bold text-neutral-300 uppercase tracking-widest py-4">
        Version 2.4.0 • Made for iPhone 12
      </p>
    </motion.div>
  );
}

function SettingsItem({ icon: Icon, label, value }: any) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5 active:bg-neutral-50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="h-7 w-7 rounded-lg bg-neutral-50 flex items-center justify-center">
          <Icon className="h-3.5 w-3.5 text-neutral-400" />
        </div>
        <span className="text-xs font-bold tracking-tight">{label}</span>
      </div>
      {value ? (
        <span className="text-[10px] font-black text-orange-500 bg-orange-50 px-2 py-1 rounded-md">{value}</span>
      ) : (
        <ChevronRight className="h-3 w-3 text-neutral-200" />
      )}
    </div>
  );
}
