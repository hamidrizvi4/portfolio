/**
 * app/page.tsx
 *
 * Home, in the order a hiring manager asks: who is this (the hero, which zooms
 * into its laptop for a short intro), what do they work with, where have they
 * done it in production, what have they built, how well did it work, what can
 * they do for us, and what else is there. The longer bio and off-duty are on
 * /about.
 */

import type { Metadata } from 'next';
import HeroSection from '@/components/home/HeroSection';
import SkillMarquee from '@/components/home/SkillMarquee';
import Experience from '@/components/home/Experience';
import SelectedWork from '@/components/home/SelectedWork';
import EarlierWork from '@/components/home/EarlierWork';
import DragGallery from '@/components/home/DragGallery';
import ImpactStrip from '@/components/home/ImpactStrip';
import Capabilities from '@/components/home/Capabilities';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <SkillMarquee />
      <Experience />
      <SelectedWork />
      <DragGallery />
      <ImpactStrip />
      <Capabilities />
      <EarlierWork label="[07] Earlier work" />
    </>
  );
}
