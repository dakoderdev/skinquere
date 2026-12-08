import {
  Bandage,
  Blend,
  CircleCheck,
  CircleQuestionMark,
  Cloud,
  CloudSun,
  Contrast,
  DropletOff,
  Droplets,
  Flame,
  Grip,
  Hourglass,
  Mountain,
  ShieldCheck,
  SunDim,
  ThermometerSun,
  Zap,
} from "lucide-react"

import { ICONS } from "@/components/check-in"
import type { Icon } from "@/components/profile/options"
import type { Concern, Sensitivity, SkinType, Symptom } from "@/lib/db"

export const SKIN_TYPE_ICONS: Record<SkinType, Icon> = {
  dry: DropletOff,
  oily: Droplets,
  combination: Contrast,
  normal: CircleCheck,
  notSure: CircleQuestionMark,
}

export const SENSITIVITY_ICONS: Record<Sensitivity, Icon> = {
  very: Zap,
  sometimes: CloudSun,
  rarely: ShieldCheck,
}

export const CONCERN_ICONS: Record<Concern, Icon> = {
  breakouts: ICONS["New pimple"],
  pores: Grip,
  redness: Flame,
  rosacea: ThermometerSun,
  flaking: ICONS.Flaking,
  dullness: Cloud,
  texture: Mountain,
  unevenTone: Blend,
  darkSpots: SunDim,
  fineLines: Hourglass,
  eczema: Bandage,
}

export const SYMPTOM_ICONS: Record<Symptom, Icon> = {
  stinging: ICONS.Stinging,
  redness: Flame,
  breakouts: ICONS["New pimple"],
  peeling: ICONS.Flaking,
  itching: ICONS.Itching,
}
