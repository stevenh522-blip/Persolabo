"use client";

import { usePersonaStore } from "@/store/personaStore";
import InputScreen from "@/components/input/InputScreen";
import GeneratingScreen from "@/components/persona/GeneratingScreen";
import PersonaScreen from "@/components/persona/PersonaScreen";
import InterviewScreen from "@/components/interview/InterviewScreen";

export default function Home() {
  const screen = usePersonaStore((s) => s.screen);

  return (
    <main>
      {screen === "input" && <InputScreen />}
      {screen === "generating" && <GeneratingScreen />}
      {screen === "persona" && <PersonaScreen />}
      {screen === "interview" && <InterviewScreen />}
    </main>
  );
}