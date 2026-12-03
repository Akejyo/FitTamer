import { Card, Copy, Screen, Title } from "@/components/demo/ui";

export default function Help() {
  return (
    <Screen back>
      <Title>How this demo works</Title>
      <Card>
        <Title>Your progress</Title>
        <Copy>Pets, XP, party and active hunts save on this device. Reloading keeps them. Clearing app data or resetting the demo removes them.</Copy>
      </Card>
      <Card>
        <Title>Movement & rewards</Title>
        <Copy>Finish a one-minute activity, then collect energy and XP. A hunt gives 60 XP, an egg, 30 energy and 10 Walking minutes.</Copy>
        <Copy muted>Hunts use simulated steps, not GPS. Friends and their movement are sample data. Demo tools simulate timer completion or add minutes.</Copy>
      </Card>
      <Card>
        <Title>Weekly party goal</Title>
        <Copy>Choose Walking or Stretching. Only that activity counts, including earlier movement this week.</Copy>
        <Copy>Weeks run Monday–Sunday in this device’s local time. Contributions reset Monday at 00:00; pets, XP and party level stay.</Copy>
        <Copy muted>After a completed week, set a new goal next Monday.</Copy>
      </Card>
    </Screen>
  );
}
