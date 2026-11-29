import { Button } from '@agar/react/button';
import { Switch } from '@agar/react/switch';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@agar/react/tabs';
import type { JSX } from 'react';

/** A few live components on the home page, to press. */
export function Showcase(): JSX.Element {
  return (
    <section className="showcase" aria-label="Try the jelly">
      <div className="showcase-row">
        <Button>Press me</Button>
        <label className="setting">
          Jelly
          <Switch defaultChecked />
        </label>
      </div>
      <Tabs defaultValue="squash">
        <TabsList aria-label="Jelly moves">
          <TabsTab value="squash">Squash</TabsTab>
          <TabsTab value="stretch">Stretch</TabsTab>
          <TabsTab value="settle">Settle</TabsTab>
        </TabsList>
        <TabsPanel value="squash">Press and hold: it squishes, keeping its volume.</TabsPanel>
        <TabsPanel value="stretch">Switch tabs: the leading edge goes first, the rest catches up.</TabsPanel>
        <TabsPanel value="settle">Let go: it wobbles, then settles and sleeps.</TabsPanel>
      </Tabs>
    </section>
  );
}
