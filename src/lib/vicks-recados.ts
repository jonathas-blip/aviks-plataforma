/** Recados do Vicks: incentivo para o que ficou para trás e lembretes da rotina (usado no servidor e no balão). */
import type { RoutineKey } from "@/lib/rotina";

export type MissedArea = RoutineKey;
export type Missed = { area: MissedArea; title: string };

const ONTEM: Record<MissedArea, string> = {
  financeiro: "não estudou a Formação de CFO",
  idiomas: "não fez a aula de idiomas",
  news: "não leu o Aviks News",
  espiritualidade: "não fez o estudo bíblico",
  leitura: "não bateu a meta de leitura",
  esporte: "não treinou",
};

const CONVITE: Record<MissedArea, (t: string) => string> = {
  financeiro: (t) => `Que tal começar hoje por "${t}"? Um passo de cada vez vira CFO.`,
  idiomas: (t) => `Que tal começar hoje pela aula "${t}"? Uns minutinhos já fazem diferença.`,
  news: (t) => `Que tal começar o dia com "${t}"? É rapidinho e ainda libera a próxima edição.`,
  espiritualidade: (t) => `Que tal reservar um momento para "${t}" hoje?`,
  leitura: (t) => `Que tal umas páginas de "${t}" hoje? Eu fico aqui torcendo.`,
  esporte: (t) => `Que tal mexer o corpo hoje com ${t}? Eu até coloco o meu tênis!`,
};

/** "Poxa, vi que você não treinou ontem. Que tal começar hoje…" */
export const missedPhrase = (m: Missed) => `Poxa, vi que você ${ONTEM[m.area]} ontem. ${CONVITE[m.area](m.title)}`;

export const RELEASE_REMINDER =
  "Lembrete: conclua as tarefas de hoje para liberar as próximas edições. Se esquecer de concluir, a próxima edição não é liberada amanhã.";
