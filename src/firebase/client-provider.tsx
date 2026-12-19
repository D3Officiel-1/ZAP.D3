'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { app, firestore, auth, storage } from '@/firebase/config';
import { FirebaseProvider } from '@/firebase/provider';

function SessionProvider({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const fs = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    if (loading) return;

    if (user && fs) {
        const userStatusRef = doc(fs, 'users', user.uid);

        const updateStatus = (isOnline: boolean) => {
             updateDoc(userStatusRef, {
                online: isOnline,
                lastSeen: serverTimestamp()
            }).catch(console.error);
        }

        // User is online
        updateStatus(true);
        
        // Real-time listener for deviceId check and document existence
        const unsubscribe = onSnapshot(userStatusRef, (doc) => {
            if (doc.exists()) {
                const userData = doc.data();
                const storedDeviceId = localStorage.getItem('deviceId');
                
                if (userData.deviceId && storedDeviceId && userData.deviceId !== storedDeviceId) {
                    console.log("Device ID mismatch. Logging out.");
                    localStorage.removeItem('userId');
                    localStorage.removeItem('user');
                    localStorage.removeItem('deviceId');

                    toast({
                        variant: 'destructive',
                        title: 'Session expirée',
                        description: 'Vous avez été déconnecté car ce compte est utilisé sur un autre appareil.',
                    });
                    
                    router.replace('/auth/login');
                }
            }
        });

        const handleBeforeUnload = () => {
            if(user) {
              updateStatus(false);
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);

        const handleOnline = () => updateStatus(true);
        const handleOffline = () => updateStatus(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            unsubscribe();
            window.removeEventListener('beforeunload', handleBeforeUnload);
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            if(user) {
                updateStatus(false);
            }
        };
    }
  }, [user, loading, router, fs, toast]);

  return <>{children}</>;
}

export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseProvider app={app} firestore={firestore} auth={auth} storage={storage}>
      <SessionProvider>
        {children}
      </SessionProvider>
    </FirebaseProvider>
  );
}
