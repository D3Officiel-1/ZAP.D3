'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PiggyBank, 
  Plus, 
  Target, 
  TrendingUp, 
  Wallet, 
  Trash2, 
  ArrowUpRight,
  TrendingDown,
  Calendar,
  Layers
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSavingsGoals, SavingsGoal } from '@/lib/savings-store';
import { useToast } from '@/hooks/use-toast';

export default function SavingsDashboard() {
  const { goals, addGoal, updateAmount, deleteGoal, totalSaved, totalTarget, isLoaded } = useSavingsGoals();
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState('Général');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalName || !newGoalTarget) return;
    addGoal(newGoalName, parseFloat(newGoalTarget), newGoalCategory);
    setNewGoalName('');
    setNewGoalTarget('');
    setIsDialogOpen(false);
    toast({
      title: "Objectif créé !",
      description: `Bonne chance pour votre épargne "${newGoalName}"`,
    });
  };

  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-neutral-50 p-4 md:p-8 pb-24 lg:pb-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header Section */}
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-neutral-900">
              Mes Objectifs <span className="text-primary italic">D'Épargne</span>
            </h1>
            <p className="text-neutral-500 font-medium">Suivez votre progression financière en toute confidentialité.</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-full shadow-lg h-12 px-6">
                <Plus className="mr-2 h-5 w-5" /> Nouvel Objectif
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Créer un objectif d'épargne</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddGoal} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom de l'objectif</Label>
                  <Input 
                    id="name" 
                    placeholder="ex: Voyage au Japon, Nouvelle voiture..." 
                    value={newGoalName}
                    onChange={(e) => setNewGoalName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="target">Montant cible (€)</Label>
                  <Input 
                    id="target" 
                    type="number" 
                    placeholder="2500" 
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Catégorie</Label>
                  <select 
                    id="category"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={newGoalCategory}
                    onChange={(e) => setNewGoalCategory(e.target.value)}
                  >
                    <option>Général</option>
                    <option>Voyage</option>
                    <option>Électronique</option>
                    <option>Santé</option>
                    <option>Logement</option>
                    <option>Loisirs</option>
                  </select>
                </div>
                <DialogFooter>
                  <Button type="submit" className="w-full">Enregistrer l'objectif</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        {/* Overview Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="border-none shadow-md bg-white overflow-hidden">
            <CardContent className="pt-6 relative">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Total Épargné</p>
                <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600">
                  <Wallet className="h-5 w-5" />
                </div>
              </div>
              <h2 className="text-4xl font-black">{totalSaved.toLocaleString()} €</h2>
              <div className="mt-4 flex items-center text-emerald-600 text-sm font-bold">
                <ArrowUpRight className="h-4 w-4 mr-1" />
                <span>En progression</span>
              </div>
              <div className="absolute bottom-0 left-0 h-1 bg-emerald-500 w-full opacity-20" />
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-white overflow-hidden">
            <CardContent className="pt-6 relative">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Objectif Global</p>
                <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
                  <Target className="h-5 w-5" />
                </div>
              </div>
              <h2 className="text-4xl font-black">{totalTarget.toLocaleString()} €</h2>
              <div className="mt-4 flex items-center text-blue-600 text-sm font-bold">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span>Cible totale</span>
              </div>
              <div className="absolute bottom-0 left-0 h-1 bg-blue-500 w-full opacity-20" />
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-white overflow-hidden sm:col-span-2 lg:col-span-1">
            <CardContent className="pt-6 relative">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Progression Globale</p>
                <div className="bg-primary/10 p-2 rounded-xl text-primary">
                  <Layers className="h-5 w-5" />
                </div>
              </div>
              <h2 className="text-4xl font-black">{Math.round(overallProgress)}%</h2>
              <div className="mt-4 space-y-2">
                <Progress value={overallProgress} className="h-2 bg-neutral-100" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Goals Grid */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <TrendingUp className="text-primary h-6 w-6" /> Mes Projets
          </h3>
          
          <div className="grid gap-6 md:grid-cols-2">
            <AnimatePresence>
              {goals.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="md:col-span-2 py-20 text-center bg-white rounded-3xl border border-dashed border-neutral-300"
                >
                  <div className="flex justify-center mb-4">
                    <PiggyBank className="h-16 w-16 text-neutral-300" />
                  </div>
                  <h4 className="text-lg font-bold text-neutral-900">Aucun objectif pour le moment</h4>
                  <p className="text-neutral-500">Commencez par ajouter votre premier rêve financier.</p>
                </motion.div>
              ) : (
                goals.map((goal) => (
                  <GoalCard 
                    key={goal.id} 
                    goal={goal} 
                    onUpdate={(amt) => updateAmount(goal.id, amt)}
                    onDelete={() => deleteGoal(goal.id)}
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoalCard({ 
  goal, 
  onUpdate, 
  onDelete 
}: { 
  goal: SavingsGoal; 
  onUpdate: (amt: number) => void;
  onDelete: () => void;
}) {
  const [amountInput, setAmountInput] = useState('');
  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const remaining = goal.targetAmount - goal.currentAmount;

  const handleUpdate = (type: 'plus' | 'minus') => {
    const val = parseFloat(amountInput);
    if (isNaN(val) || val <= 0) return;
    onUpdate(type === 'plus' ? val : -val);
    setAmountInput('');
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="group border-none shadow-lg bg-white overflow-hidden relative">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  {goal.category}
                </span>
                <span className="text-xs text-neutral-400 font-medium">
                  Créé le {new Date(goal.createdAt).toLocaleDateString()}
                </span>
              </div>
              <CardTitle className="text-2xl font-black tracking-tight">{goal.name}</CardTitle>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onDelete}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-neutral-300 hover:text-destructive hover:bg-destructive/10 rounded-full"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-3xl font-black text-neutral-900">
                {goal.currentAmount.toLocaleString()} <span className="text-lg text-neutral-400 font-bold">/ {goal.targetAmount.toLocaleString()} €</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Restant</p>
              <p className="text-lg font-bold text-primary">{Math.max(0, remaining).toLocaleString()} €</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-black uppercase tracking-widest">
              <span className="text-neutral-500">{Math.round(progress)}% complété</span>
            </div>
            <Progress value={progress} className="h-3 bg-neutral-100" />
          </div>

          <div className="flex gap-2 pt-2">
            <div className="relative flex-1">
              <Input
                type="number"
                placeholder="Montant..."
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="pr-10 h-11 rounded-xl"
              />
              <PiggyBank className="absolute right-3 top-3 h-5 w-5 text-neutral-300" />
            </div>
            <Button 
              onClick={() => handleUpdate('plus')}
              className="h-11 px-4 bg-emerald-600 hover:bg-emerald-700 rounded-xl"
            >
              <Plus className="h-5 w-5" />
            </Button>
            <Button 
              onClick={() => handleUpdate('minus')}
              variant="outline"
              className="h-11 px-4 border-neutral-200 hover:bg-neutral-50 rounded-xl"
            >
              <TrendingDown className="h-5 w-5 text-neutral-400" />
            </Button>
          </div>
        </CardContent>
        {progress >= 100 && (
          <div className="absolute top-0 right-0 p-2">
            <div className="bg-emerald-500 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl rounded-tr-xl shadow-lg">
              COMPLÉTÉ 🎉
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
