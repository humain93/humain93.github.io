import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PortfolioDatabase } from '../types/portfolio';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolioData';
import { LAST_GH_COMMIT_TS_KEY } from '../utils/githubPublisher';

const LOCAL_STORAGE_KEY = 'phd_research_portfolio_db_v6';
const LOCAL_STORAGE_TS_KEY = 'phd_research_portfolio_ts_v6';
const SESSION_AUTH_KEY = 'phd_research_cms_auth_v1';

interface PortfolioContextValue {
  data: PortfolioDatabase;
  isLoading: boolean;
  isSaving: boolean;
  lastSavedAt: string | null;
  isAdminAuthenticated: boolean;
  adminPasscode: string;
  verifyAdminPasscode: (passcode: string) => Promise<boolean>;
  logoutAdmin: () => void;
  savePortfolioData: (nextData: PortfolioDatabase) => Promise<boolean>;
  resetToDefaults: () => Promise<void>;
  exportDatabaseJson: () => void;
  importDatabaseJson: (jsonString: string) => Promise<boolean>;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioDatabase>(() => {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.profile && Array.isArray(parsed.projects)) {
          return parsed;
        }
      }
    } catch {
      // ignore localStorage read errors
    }
    return DEFAULT_PORTFOLIO_DATA;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [adminPasscode, setAdminPasscode] = useState<string>(() => {
    try {
      return (
        sessionStorage.getItem(SESSION_AUTH_KEY) ||
        localStorage.getItem(SESSION_AUTH_KEY) ||
        ''
      );
    } catch {
      return '';
    }
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return Boolean(
        sessionStorage.getItem(SESSION_AUTH_KEY) || localStorage.getItem(SESSION_AUTH_KEY)
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    let mounted = true;

    async function fetchLatestFromGitHubPublicOrConfigured(): Promise<PortfolioDatabase | null> {
      try {
        let owner = 'humain93';
        let repo = 'humain93.github.io';
        let branch = 'main';
        let token = '';

        const rawCfg = localStorage.getItem('phd_portfolio_github_sync_config_v1');
        if (rawCfg) {
          const cfg = JSON.parse(rawCfg);
          if (cfg.owner?.trim()) owner = cfg.owner.trim();
          if (cfg.repo?.trim()) repo = cfg.repo.trim();
          if (cfg.branch?.trim()) branch = cfg.branch.trim();
          token = (
            cfg.token ||
            sessionStorage.getItem('phd_portfolio_github_pat_session_v1') ||
            ''
          ).trim();
        } else {
          token = (sessionStorage.getItem('phd_portfolio_github_pat_session_v1') || '').trim();
        }

        const headers: HeadersInit = {
          Accept: 'application/vnd.github.raw+json',
        };
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const ghRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/public/data/portfolio.json?ref=${encodeURIComponent(branch)}&t=${Date.now()}`,
          { headers, cache: 'no-store' }
        );
        if (ghRes.ok) {
          const ghData = await ghRes.json();
          if (ghData && ghData.profile && Array.isArray(ghData.projects)) {
            return ghData as PortfolioDatabase;
          }
        }
      } catch {
        // Ignore GitHub fetch errors
      }
      return null;
    }

    async function initializePortfolioData() {
      const localCachedRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
      const localSavedTs = Number(localStorage.getItem(LOCAL_STORAGE_TS_KEY) || '0');
      let localCachedData: PortfolioDatabase | null = null;
      try {
        if (localCachedRaw) {
          const parsed = JSON.parse(localCachedRaw);
          if (parsed && parsed.profile && Array.isArray(parsed.projects)) {
            localCachedData = parsed;
          }
        }
      } catch {
        localCachedData = null;
      }
      const localTs = Math.max(localSavedTs, Number(localCachedData?.lastUpdatedTs || 0));

      // 1. Check if the local Express backend (/api/portfolio) is active (AI Studio dev/server environment).
      try {
        const res = await fetch('/api/portfolio', { cache: 'no-store' });
        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const serverData: PortfolioDatabase = await res.json();
            if (mounted && serverData && serverData.profile && Array.isArray(serverData.projects)) {
              const serverTs = Number(serverData.lastUpdatedTs || 0);

              // If the user's browser has newer CMS edits than the server file (e.g. after an AI Studio VFS turn reset),
              // preserve the user's newer local edits and immediately push them back to the Express server!
              if (localCachedData && localTs > serverTs) {
                const syncedLocal: PortfolioDatabase = {
                  ...localCachedData,
                  lastUpdatedTs: localTs,
                };
                setData(syncedLocal);
                setIsLoading(false);
                fetch('/api/portfolio', {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-admin-passcode':
                      sessionStorage.getItem(SESSION_AUTH_KEY) || 'phd2027',
                  },
                  body: JSON.stringify(syncedLocal),
                }).catch(() => {});
                return;
              }

              setData(serverData);
              try {
                localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(serverData));
                if (serverTs > 0) {
                  localStorage.setItem(LOCAL_STORAGE_TS_KEY, String(serverTs));
                }
              } catch {
                // ignore quota error
              }
              setIsLoading(false);
              return;
            }
          }
        }
      } catch {
        // Running on static host (e.g., GitHub Pages) without Express backend
      }

      // 2. Running on static hosting (GitHub Pages): fetch both static ./data/portfolio.json and live GitHub repo raw JSON,
      // and pick whichever source (including localCachedData) has the newest lastUpdatedTs!
      let staticData: PortfolioDatabase | null = null;
      try {
        const staticRes = await fetch(`./data/portfolio.json?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (staticRes.ok) {
          const contentType = staticRes.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const parsed = await staticRes.json();
            if (parsed && parsed.profile && Array.isArray(parsed.projects)) {
              staticData = parsed;
            }
          }
        }
      } catch {
        staticData = null;
      }

      const ghLiveData = await fetchLatestFromGitHubPublicOrConfigured();

      const candidates: { source: PortfolioDatabase; ts: number }[] = [];
      if (localCachedData) {
        candidates.push({
          source: localCachedData,
          ts: localTs,
        });
      }
      if (ghLiveData) {
        candidates.push({
          source: ghLiveData,
          ts: Number(ghLiveData.lastUpdatedTs || localStorage.getItem(LAST_GH_COMMIT_TS_KEY) || 1),
        });
      }
      if (staticData) {
        candidates.push({
          source: staticData,
          ts: Number(staticData.lastUpdatedTs || 0),
        });
      }

      if (candidates.length > 0 && mounted) {
        candidates.sort((a, b) => b.ts - a.ts);
        const winner = candidates[0].source;
        setData(winner);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(winner));
          if (candidates[0].ts > 0) {
            localStorage.setItem(LOCAL_STORAGE_TS_KEY, String(candidates[0].ts));
          }
        } catch {
          // ignore
        }
      }

      if (mounted) {
        setIsLoading(false);
      }
    }

    initializePortfolioData();
    return () => {
      mounted = false;
    };
  }, []);

  const verifyAdminPasscode = useCallback(async (passcode: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      if (res.ok) {
        setAdminPasscode(passcode);
        setIsAdminAuthenticated(true);
        try {
          sessionStorage.setItem(SESSION_AUTH_KEY, passcode);
          localStorage.setItem(SESSION_AUTH_KEY, passcode);
        } catch {
          // ignore
        }
        return true;
      }
      return false;
    } catch {
      // Static fallback if backend route isn't active (e.g., on GitHub Pages)
      if (passcode === 'phd2027') {
        setAdminPasscode(passcode);
        setIsAdminAuthenticated(true);
        try {
          sessionStorage.setItem(SESSION_AUTH_KEY, passcode);
          localStorage.setItem(SESSION_AUTH_KEY, passcode);
        } catch {
          // ignore
        }
        return true;
      }
      return false;
    }
  }, []);

  const logoutAdmin = useCallback(() => {
    setAdminPasscode('');
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
      localStorage.removeItem(SESSION_AUTH_KEY);
    } catch {
      // ignore
    }
  }, []);

  const savePortfolioData = useCallback(
    async (nextData: PortfolioDatabase): Promise<boolean> => {
      setIsSaving(true);
      const nowTs = Date.now();
      const stampedData: PortfolioDatabase = {
        ...nextData,
        lastUpdatedTs: nowTs,
      };
      setData(stampedData);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stampedData));
        localStorage.setItem(LOCAL_STORAGE_TS_KEY, String(nowTs));
      } catch {
        // ignore storage quota warning
      }

      try {
        const res = await fetch('/api/portfolio', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-passcode': adminPasscode || 'phd2027',
          },
          body: JSON.stringify(stampedData),
        });
        if (res.ok) {
          const json = await res.json();
          if (json && json.data && json.data.profile) {
            setData(json.data);
            try {
              localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(json.data));
              if (json.data.lastUpdatedTs) {
                localStorage.setItem(LOCAL_STORAGE_TS_KEY, String(json.data.lastUpdatedTs));
              }
            } catch {
              // ignore
            }
          }
        }
        const timestamp = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        setLastSavedAt(timestamp);
        setIsSaving(false);
        return res.ok;
      } catch {
        const timestamp = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        setLastSavedAt(timestamp);
        setIsSaving(false);
        return true;
      }
    },
    [adminPasscode]
  );

  const resetToDefaults = useCallback(async () => {
    setIsSaving(true);
    setData(DEFAULT_PORTFOLIO_DATA);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_PORTFOLIO_DATA));
      localStorage.setItem(LOCAL_STORAGE_TS_KEY, String(Date.now()));
      await fetch('/api/portfolio/reset', {
        method: 'POST',
        headers: {
          'x-admin-passcode': adminPasscode || 'phd2027',
        },
      });
    } catch {
      // ignore offline error
    } finally {
      setLastSavedAt(new Date().toLocaleTimeString());
      setIsSaving(false);
    }
  }, [adminPasscode]);

  const exportDatabaseJson = useCallback(() => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'phd-portfolio-database.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [data]);

  const importDatabaseJson = useCallback(
    async (jsonString: string): Promise<boolean> => {
      try {
        const parsed: PortfolioDatabase = JSON.parse(jsonString);
        if (!parsed || !parsed.profile || !Array.isArray(parsed.projects)) {
          return false;
        }
        return await savePortfolioData(parsed);
      } catch {
        return false;
      }
    },
    [savePortfolioData]
  );

  return (
    <PortfolioContext.Provider
      value={{
        data,
        isLoading,
        isSaving,
        lastSavedAt,
        isAdminAuthenticated,
        adminPasscode,
        verifyAdminPasscode,
        logoutAdmin,
        savePortfolioData,
        resetToDefaults,
        exportDatabaseJson,
        importDatabaseJson,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
