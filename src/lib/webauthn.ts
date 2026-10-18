/**
 * @fileOverview Utilitaires pour l'API WebAuthn (Web Authentication).
 * Permet d'enregistrer et de vérifier des credentials biométriques réels.
 */

const STORAGE_KEY = 'app-webauthn-credential-id';

export async function isWebAuthnAvailable(): Promise<boolean> {
  return (
    typeof window !== 'undefined' &&
    window.PublicKeyCredential !== undefined &&
    typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function' &&
    (await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())
  );
}

/**
 * Vérifie si un enregistrement biométrique existe déjà sur cet appareil.
 */
export function hasRegisteredBiometrics(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(STORAGE_KEY);
}

export async function registerBiometrics(username: string = 'utilisateur-mes-objectifs'): Promise<boolean> {
  if (!(await isWebAuthnAvailable())) return false;

  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const userId = crypto.getRandomValues(new Uint8Array(16));

  const publicKey: PublicKeyCredentialCreationOptions = {
    challenge,
    rp: {
      name: 'Mes Objectifs 🇨🇮',
      id: window.location.hostname,
    },
    user: {
      id: userId,
      name: username,
      displayName: username,
    },
    pubKeyCredParams: [{ alg: -7, type: 'public-key' }, { alg: -257, type: 'public-key' }],
    authenticatorSelection: {
      authenticatorAttachment: 'platform',
      userVerification: 'required',
    },
    timeout: 60000,
    attestation: 'none',
  };

  try {
    const credential = (await navigator.credentials.create({ publicKey })) as PublicKeyCredential;
    if (credential) {
      // Stocker l'ID du credential pour validation ultérieure
      localStorage.setItem(STORAGE_KEY, btoa(String.fromCharCode(...new Uint8Array(credential.rawId))));
      return true;
    }
    return false;
  } catch (error) {
    console.error('Erreur WebAuthn Registration:', error);
    return false;
  }
}

export async function authenticateBiometrics(): Promise<boolean> {
  if (!(await isWebAuthnAvailable())) return false;

  const credentialIdB64 = localStorage.getItem(STORAGE_KEY);
  if (!credentialIdB64) return false;

  const credentialId = Uint8Array.from(atob(credentialIdB64), c => c.charCodeAt(0));
  const challenge = crypto.getRandomValues(new Uint8Array(32));

  const publicKey: PublicKeyCredentialRequestOptions = {
    challenge,
    allowCredentials: [{
      id: credentialId,
      type: 'public-key',
      transports: ['internal'],
    }],
    userVerification: 'required',
    timeout: 60000,
  };

  try {
    const assertion = await navigator.credentials.get({ publicKey });
    return !!assertion;
  } catch (error) {
    console.error('Erreur WebAuthn Authentication:', error);
    return false;
  }
}
