import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@agar/react/select';
import type { JSX } from 'react';

const FLAVOURS = {
  Berries: ['Blackcurrant', 'Blueberry', 'Raspberry', 'Strawberry'],
  Citrus: ['Grapefruit', 'Lemon', 'Lime', 'Orange'],
  Orchard: ['Apple', 'Cherry', 'Peach', 'Plum'],
} as const;

// The flavours, in groups, with a line between each.
function flavourGroups(): JSX.Element[] {
  return Object.entries(FLAVOURS).map(([group, flavours], index) => (
    <SelectGroup key={group}>
      {index > 0 && <SelectSeparator />}
      <SelectGroupLabel>{group}</SelectGroupLabel>
      {flavours.map((flavour) => (
        <SelectItem key={flavour} value={flavour.toLowerCase()}>
          {flavour}
        </SelectItem>
      ))}
    </SelectGroup>
  ));
}

/** Live selects: a short list, a long grouped one that scrolls, and a disabled one. */
export function SelectExamples(): JSX.Element {
  return (
    <div className="demo">
      <Select defaultValue="grape">
        <SelectLabel>Jelly</SelectLabel>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="grape">Grape</SelectItem>
          <SelectItem value="strawberry">Strawberry</SelectItem>
          <SelectItem value="lime">Lime</SelectItem>
          <SelectItem value="orange" disabled>
            Orange (sold out)
          </SelectItem>
          <SelectItem value="peach">Peach</SelectItem>
        </SelectContent>
      </Select>
      <Select placeholder="Pick a flavour">
        <SelectLabel>Flavour</SelectLabel>
        <SelectTrigger />
        <SelectContent>{flavourGroups()}</SelectContent>
      </Select>
      <Select defaultValue="glass" disabled>
        <SelectLabel>Material</SelectLabel>
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="glass">Glass</SelectItem>
          <SelectItem value="frost">Frost</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
