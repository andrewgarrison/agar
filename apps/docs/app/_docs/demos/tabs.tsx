import { Tabs, TabsList, TabsPanel, TabsTab } from '@agar/react/tabs';
import type { JSX } from 'react';

/** Live tabs: the default, one with a disabled tab, and a vertical list. */
export function TabsExamples(): JSX.Element {
  return (
    <div className="demo">
      <Tabs defaultValue="tokens">
        <TabsList aria-label="Agar topics">
          <TabsTab value="tokens">Tokens</TabsTab>
          <TabsTab value="motion">Motion</TabsTab>
          <TabsTab value="access">Access</TabsTab>
          <TabsTab value="perf">Perf</TabsTab>
        </TabsList>
        <TabsPanel value="tokens">Colour, spacing, radius and motion, in light and dark.</TabsPanel>
        <TabsPanel value="motion">Springs, not tweens: every jelly settles on its own physics.</TabsPanel>
        <TabsPanel value="access">Behaviour and ARIA come from UI SDK. The canvas is decorative.</TabsPanel>
        <TabsPanel value="perf">One WebGL context and one animation loop for the whole page.</TabsPanel>
      </Tabs>

      <Tabs defaultValue="yearly">
        <TabsList aria-label="Billing plans">
          <TabsTab value="monthly">Monthly</TabsTab>
          <TabsTab value="yearly">Yearly</TabsTab>
          <TabsTab value="team" disabled>
            Team (coming soon)
          </TabsTab>
        </TabsList>
        <TabsPanel value="monthly">Billed every month. Cancel any time.</TabsPanel>
        <TabsPanel value="yearly">Billed once a year, with two months free.</TabsPanel>
        <TabsPanel value="team">Shared billing for a whole team.</TabsPanel>
      </Tabs>

      <Tabs defaultValue="profile" orientation="vertical">
        <TabsList aria-label="Settings">
          <TabsTab value="profile">Profile</TabsTab>
          <TabsTab value="account">Account</TabsTab>
          <TabsTab value="privacy">Privacy</TabsTab>
        </TabsList>
        <TabsPanel value="profile">Your name, photo and bio.</TabsPanel>
        <TabsPanel value="account">Email, password and sign-in methods.</TabsPanel>
        <TabsPanel value="privacy">Who can see your work, and what we keep.</TabsPanel>
      </Tabs>
    </div>
  );
}
