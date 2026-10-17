'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useSavingsGoals } from '@/lib/savings-store';

export default function StatsPage() {
  const { goals, totalSaved, totalTarget, isLoaded } = useSavingsGoals();

  if (!isLoaded) return null;

  const data = goals.map((g) => ({
    name: g.name.length > 8 ? g.name.substring(0, 8) + '..' : g.name,
    amount: g.currentAmount,
    color: '#FF9500'
  }));

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-4"
    >
      <Card variant="glass" className="p-4 border-none shadow-none">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-sm font-black tracking-tight">Répartition</CardTitle>
          <CardDescription className="text-[10px]">Tes économies par projet</CardDescription>
        </CardHeader>
        <div className="h-48 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 8, fontWeight: 800 }} />
              <YAxis hide />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="ios-glass-strong p-2 rounded-xl border-none shadow-xl">
                        <p className="text-[10px] font-black">{payload[0].value.toLocaleString()} F</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
         <div className="ios-glass p-4 rounded-2xl border-white/60">
            <p className="text-[8px] font-black text-neutral-400 uppercase tracking-widest mb-1">Cible Moyenne</p>
            <p className="text-sm font-[1000] tracking-tighter">
              {goals.length > 0 ? Math.round(totalTarget / goals.length).toLocaleString() : 0} F
            </p>
         </div>
         <div className="ios-glass p-4 rounded-2xl border-white/60">
            <p className="text-[8px] font-black text-neutral-400 uppercase tracking-widest mb-1">Taux Global</p>
            <p className="text-sm font-[1000] tracking-tighter text-orange-500">
              {totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0}%
            </p>
         </div>
      </div>
    </motion.div>
  );
}
