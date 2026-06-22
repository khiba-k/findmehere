import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { collection, doc, getDoc, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { CompletionState } from '@/types/sidebar.types';

const DEFAULT: CompletionState = {
  profile: false,
  availability: false,
  services: false,
  published: false,
};

export function useSidebar(uid: string | null) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
  const [completion, setCompletion] = useState<CompletionState>(DEFAULT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }

    async function fetchCompletion() {
      try {
        const [userSnap, availSnap, servicesSnap] = await Promise.all([
          getDoc(doc(db, 'users', uid!)),
          getDoc(doc(db, 'availability', uid!)),
          getDocs(query(collection(db, 'services'), where('uid', '==', uid!), limit(1))),
        ]);

        const user = userSnap.exists() ? userSnap.data() : null;
        const avail = availSnap.exists() ? availSnap.data() : null;
        const days = (avail?.days ?? {}) as Record<string, { enabled?: boolean }>;

        setCompletion({
          profile: !!(user?.displayName && user?.bio),
          availability: Object.values(days).some(d => d?.enabled === true),
          services: !servicesSnap.empty,
          published: !!user?.isActive,
        });
      } catch {
        // silent — keep defaults
      } finally {
        setLoading(false);
      }
    }

    fetchCompletion();
  }, [uid, pathname]);

  return {
    expanded,
    toggle: () => setExpanded(v => !v),
    completion,
    loading,
  };
}
