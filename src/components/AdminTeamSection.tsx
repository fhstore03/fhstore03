import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Check, Copy, ShieldCheck, Smartphone, Trash2, UserPlus } from 'lucide-react';
import {
  buildFirestoreErrorInfo,
  db,
  OperationType,
} from '../firebase';
import { clampString, sanitizeFirestoreId } from '../types';

interface AdminEntry {
  id: string;
  email: string;
  role: string;
}

interface AdminTeamSectionProps {
  currentUserId: string;
  currentUserEmail: string;
  bootstrapAdminEmail: string;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  notify: (type: 'success' | 'error', text: string) => void;
}

export const AdminTeamSection: React.FC<AdminTeamSectionProps> = ({
  currentUserId,
  currentUserEmail,
  bootstrapAdminEmail,
  busy,
  setBusy,
  notify,
}) => {
  const [admins, setAdmins] = useState<AdminEntry[]>([]);
  const [adminsError, setAdminsError] = useState('');
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [copiedUid, setCopiedUid] = useState(false);

  useEffect(() => {
    setAdminsError('');
    const q = query(collection(db, 'admins'), limit(50));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: AdminEntry[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            email: String(data.email || ''),
            role: String(data.role || 'admin'),
          };
        });
        setAdmins(list);
      },
      (error) => {
        const info = buildFirestoreErrorInfo(error, OperationType.LIST, 'admins');
        console.error('Firestore Error: ', JSON.stringify(info));
        setAdminsError(
          'Ek yönetici listesi şu an okunamadı. Ana yönetici hesabınız aktif kalmaya devam ediyor.'
        );
      }
    );
    return unsub;
  }, []);

  const handleCopyMyUid = () => {
    void navigator.clipboard?.writeText(currentUserId);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 1800);
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = sanitizeFirestoreId(newUid.trim());
    const email = clampString(newEmail.trim().toLowerCase(), 160);
    if (!uid || newUid.trim().length < 6) {
      notify('error', 'Geçerli bir kullanıcı kimliği (UID) girin.');
      return;
    }
    if (!email || !email.includes('@')) {
      notify('error', 'Geçerli bir Google e-posta adresi girin.');
      return;
    }

    setBusy(true);
    try {
      await setDoc(doc(db, 'admins', uid), {
        email,
        role: 'admin',
        createdAt: serverTimestamp(),
      });
      setNewUid('');
      setNewEmail('');
      notify('success', `${email} yönetici olarak eklendi.`);
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.CREATE, `admins/${uid}`);
      console.error('Firestore Error: ', JSON.stringify(info));
      notify(
        'error',
        'Yönetici eklenemedi. Android Firebase kurallarında admins yazma iznini kontrol edin.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveAdmin = async (entry: AdminEntry) => {
    if (entry.id === currentUserId) {
      notify('error', 'Kendi aktif yönetici hesabınızı silemezsiniz.');
      return;
    }
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'admins', entry.id));
      notify('success', `${entry.email || entry.id} yönetici listesinden kaldırıldı.`);
    } catch (error) {
      const info = buildFirestoreErrorInfo(error, OperationType.DELETE, `admins/${entry.id}`);
      console.error('Firestore Error: ', JSON.stringify(info));
      notify('error', 'Yönetici kaldırılamadı.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5">
        <form
          onSubmit={handleAddAdmin}
          className="space-y-4 rounded-xl border border-[#E4DFD5] bg-[#F8F6F1] p-4"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-[#242E34]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#111315]">Yeni Yönetici Ekle</h3>
          </div>
          <p className="text-xs leading-relaxed text-[#5C5E62]">
            Yetki vermek istediğiniz kişi önce kendi Google hesabıyla yönetim paneline bir kez
            giriş yapıp ekranda görünen UID bilgisini size iletmelidir.
          </p>
          <div>
            <label htmlFor="admin-uid-input" className="block text-xs font-medium text-[#4A4C50]">
              Kullanıcı Kimliği (UID)
            </label>
            <input
              id="admin-uid-input"
              type="text"
              required
              maxLength={128}
              value={newUid}
              onChange={(e) => setNewUid(e.target.value)}
              placeholder="Örn. AbCdEf123456..."
              className="mt-1 w-full rounded-lg border border-[#DCD6C8] bg-white px-3 py-2.5 text-sm font-mono focus:border-[#242E34] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="admin-email-input" className="block text-xs font-medium text-[#4A4C50]">
              Google E-posta Adresi
            </label>
            <input
              id="admin-email-input"
              type="email"
              required
              maxLength={160}
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="ornek@gmail.com"
              className="mt-1 w-full rounded-lg border border-[#DCD6C8] bg-white px-3 py-2.5 text-sm focus:border-[#242E34] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#242E34] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A2227] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Yönetici Yetkisi Ver</span>
          </button>
        </form>

        <div className="rounded-xl border border-[#E4DFD5] bg-white p-4">
          <div className="flex items-start gap-2.5">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#A8623B]" aria-hidden="true" />
            <div className="space-y-1 text-xs leading-relaxed text-[#5C5E62]">
              <p className="font-semibold text-[#111315]">Telefon Doğrulama Kodu (SMS)</p>
              <p>
                SMS doğrulama kodunun çalışması için Firebase Console → Authentication → Sign-in
                method bölümünden <strong>Phone</strong> sağlayıcısını açmanız gerekir (ücretsiz
                günlük SMS kotası sonrası ücretlendirme oluşabilir). İsterseniz açtıktan sonra
                ekleyebilirim.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 lg:col-span-7">
        <div className="rounded-xl border border-[#E4DFD5] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#111315]">Aktif Hesabınız</p>
              <p className="truncate text-xs text-[#5C5E62]">{currentUserEmail}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyMyUid}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-[#F8F6F1] px-3 py-1.5 text-xs font-semibold text-[#242E34] hover:bg-[#EFECE4]"
            >
              {copiedUid ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>UID Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>UID Kopyala</span>
                </>
              )}
            </button>
          </div>
          <code className="mt-2 block truncate rounded-lg bg-[#F8F6F1] px-3 py-1.5 text-[11px] text-[#4A4C50]">
            {currentUserId}
          </code>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-[#111315]">Yetkili Yöneticiler</h3>
          {adminsError && (
            <p className="rounded-lg border border-[#FDE68A] bg-[#FEFCE8] px-3 py-2 text-xs text-[#854D0E]">
              {adminsError}
            </p>
          )}
          <div className="divide-y divide-[#ECEAE4] rounded-xl border border-[#E4DFD5] bg-white">
            <div className="flex items-center justify-between gap-3 p-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#166534]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#111315]">
                    {bootstrapAdminEmail}
                  </p>
                  <p className="text-xs text-[#5C5E62]">Ana yönetici</p>
                </div>
              </div>
            </div>

            {admins
              .filter((a) => a.email.toLowerCase() !== bootstrapAdminEmail.toLowerCase())
              .map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 p-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#111315]">
                      {entry.email || 'Yönetici'}
                    </p>
                    <p className="truncate font-mono text-[11px] text-[#6B7280]">{entry.id}</p>
                  </div>
                  {entry.id !== currentUserId && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRemoveAdmin(entry)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FECACA] text-[#991B1B] hover:bg-[#FEF2F2]"
                      aria-label={`${entry.email || entry.id} yönetici yetkisini kaldır`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
