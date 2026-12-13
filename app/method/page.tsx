"use client";

import { RUBRIC } from "@/lib/rubric";
import { useApp } from "@/components/Providers";
import type { DictKey } from "@/lib/i18n";

export default function MethodPage() {
  const { t } = useApp();
  const blocks: [string, string][] = [
    [t("method_agents"), t("method_agents_d")],
    [t("method_saw"), t("method_saw_d")],
    [t("method_ko"), t("method_ko_d")],
    [t("method_classes"), t("method_classes_d")],
    [t("method_scope"), t("method_scope_d")],
  ];
  return (
    <div className="wrap py-12 md:py-16">
      <p className="kicker">{t("nav_method")}</p>
      <h1 className="serif text-4xl md:text-5xl mt-3 tracking-tight">{t("method_title")}</h1>
      <p className="mt-4 max-w-2xl muted">{t("method_sub")}</p>

      <div className="mt-12 grid gap-x-12 gap-y-8 md:grid-cols-2">
        {blocks.map(([h, d]) => (
          <section key={h} className="border-t rule pt-4">
            <h2 className="text-lg font-medium">{h}</h2>
            <p className="mt-2 muted text-[0.95rem] leading-relaxed">{d}</p>
          </section>
        ))}
      </div>

      <section className="border-t rule pt-6 mt-14">
        <h2 className="kicker mb-4">{t("method_rubric")}</h2>
        <div className="scrollx">
          <table className="data min-w-[52rem]">
            <thead>
              <tr>
                <th className="w-12">ID</th>
                <th>{t("col_dimension")}</th>
                <th>{t("col_indicator")}</th>
                <th>{t("col_unit")}</th>
                <th>{t("col_threshold")}</th>
                <th>{t("col_basis")}</th>
              </tr>
            </thead>
            <tbody>
              {RUBRIC.map((r) => {
                return (
                  <tr key={r.id}>
                    <td className="mono">{r.id}</td>
                    <td className="muted">{t(`dim_${r.dimension}` as DictKey)}</td>
                    <td>
                      {t(`ind_${r.id}` as DictKey)}
                      {r.knockout ? <span className="block text-xs neg">knockout</span> : null}
                    </td>
                    <td className="muted text-sm">{r.unit}</td>
                    <td className="text-sm num">{t(`thr_${r.id}` as DictKey)}</td>
                    <td className="text-sm muted">{r.basis}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm muted max-w-3xl">{t("method_thresholds_note")}</p>
      </section>
    </div>
  );
}
