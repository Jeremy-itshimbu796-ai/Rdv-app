"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BellIcon } from "@/components/Icons";
import { chargerNotifications, marquerNotificationsVues, type Notification } from "@/lib/notifications";
import { useLangue, useT } from "@/components/i18n/LangueProvider";
import { localeIntl } from "@/lib/i18n/config";
import { pluriel } from "@/lib/i18n/traduire";

const RAFRAICHISSEMENT_MS = 60_000;

export function NotificationsButton() {
  const t = useT();
  const locale = localeIntl(useLangue());
  const [ouvert, setOuvert] = useState(false);
  const [notifications, setNotifications] = useState<Notification[] | null>(null);
  const [nonLues, setNonLues] = useState(0);
  const conteneurRef = useRef<HTMLDivElement>(null);

  const charger = useCallback(async () => {
    try {
      const resultat = await chargerNotifications();
      setNotifications(resultat.notifications);
      setNonLues(resultat.nonLues);
    } catch {
      setNotifications((precedentes) => precedentes ?? []);
    }
  }, []);

  // Chargement initial puis toutes les minutes tant que l'onglet est visible.
  useEffect(() => {
    charger();
    const minuteur = window.setInterval(() => {
      if (document.visibilityState === "visible") charger();
    }, RAFRAICHISSEMENT_MS);
    return () => window.clearInterval(minuteur);
  }, [charger]);

  // À l'ouverture : tout est marqué comme lu (le point disparaît).
  useEffect(() => {
    if (!ouvert || nonLues === 0) return;
    setNonLues(0);
    marquerNotificationsVues().catch(() => undefined);
  }, [ouvert, nonLues]);

  useEffect(() => {
    if (!ouvert) return;
    function surClicExterieur(e: MouseEvent) {
      if (!conteneurRef.current?.contains(e.target as Node)) setOuvert(false);
    }
    function surEchap(e: KeyboardEvent) {
      if (e.key === "Escape") setOuvert(false);
    }
    document.addEventListener("mousedown", surClicExterieur);
    document.addEventListener("keydown", surEchap);
    return () => {
      document.removeEventListener("mousedown", surClicExterieur);
      document.removeEventListener("keydown", surEchap);
    };
  }, [ouvert]);

  return (
    <div className="notif-wrap" ref={conteneurRef}>
      <button
        type="button"
        className="notif-btn"
        aria-label={nonLues > 0 ? pluriel(t, "cadre.notifications.nouvelles", nonLues) : t("cadre.notifications.titre")}
        aria-expanded={ouvert}
        onClick={() => setOuvert((v) => !v)}
      >
        <BellIcon size={19} />
        {nonLues > 0 && (
          <span className="notif-compteur" aria-hidden="true">
            {nonLues > 9 ? "9+" : nonLues}
          </span>
        )}
      </button>

      {ouvert && (
        <div className="notif-popover">
          <div className="notif-popover-title">{t("cadre.notifications.titre")}</div>
          {notifications === null ? (
            <div className="notif-empty">{t("commun.chargement")}</div>
          ) : notifications.length === 0 ? (
            <div className="notif-empty">{t("cadre.notifications.aucune")}</div>
          ) : (
            <ul className="notif-list">
              {notifications.map((n) => (
                <li key={n.id} className={`notif-item ${n.nonLue ? "notif-item-nouvelle" : ""}`}>
                  <Link
                    href={n.lien ?? `/dashboard/agenda?vue=jour&date=${n.jour}`}
                    className="notif-lien"
                    onClick={() => setOuvert(false)}
                  >
                    <span className={`notif-pastille notif-pastille-${n.type}`} aria-hidden="true" />
                    <span className="notif-texte">
                      <span className="notif-message">{n.message}</span>
                      <span className="notif-detail">{n.detail}</span>
                      <span className="notif-date">{depuisCombienDeTemps(n.date, locale)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** « il y a 5 min », « 5 min ago »… dans la langue affichée (Intl.RelativeTimeFormat). */
function depuisCombienDeTemps(iso: string, locale: string): string {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return rtf.format(0, "second");
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const heures = Math.round(minutes / 60);
  if (heures < 24) return rtf.format(-heures, "hour");
  return rtf.format(-Math.round(heures / 24), "day");
}
