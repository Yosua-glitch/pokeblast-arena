import { Direction, FighterId, WildEnemyArchetype } from './types';

export type SpritePalette = Record<string, string>;

interface PixelSpriteTemplate {
  width: number;
  height: number;
  palette: SpritePalette;
  down: string[];
  up: string[];
  side: string[];
}

// Shared outline & common colors:
// K = #0F172A (dark ink outline)
// W = #FFFFFF (eye shine / highlight)
// R = #EF4444 (crimson accent)
// Y = #FDE047 (gold/yellow accent)
// C = #38BDF8 (cyan plasma/water)

const FIGHTER_NORMAL: Record<FighterId, PixelSpriteTemplate> = {
  pyrofox: {
    width: 16,
    height: 16,
    palette: {
      K: '#0F172A',
      O: '#F97316', // main orange fur
      D: '#C2410C', // deep burnt orange shade
      M: '#FEF3C7', // cream chest & inner ear
      R: '#EF4444', // flame red
      Y: '#FDE047', // flame core yellow
      W: '#FFFFFF',
    },
    down: [
      '..KK......KK....',
      '.KOYK....KYOK...',
      '.KOMK....KMOK...',
      '.KOOKKKKKKOOK...',
      '..KOOOOOOOOOK...',
      '.KOOOWKOOOWOOK..',
      '.KOOKOKOKOOKOK..',
      '.KOOODDDDDDOOK..',
      '..KKOMMMMMOKK...',
      '.KRRKMMMMMKDDK..',
      'KRYRKOOOOOKDDK..',
      'KRRKKOOOOOKKK...',
      '..KKODDDDDOKK...',
      '...KOOK.KOOK....',
      '...KDDK.KDDK....',
      '...KKK...KKK....',
    ],
    up: [
      '..KK......KK....',
      '.KDDK....KDDK...',
      '.KODK....KDOK...',
      '.KDDKKKKKKDDK...',
      '..KDDDDDDDDDK...',
      '.KDDDDDDDDDDDK..',
      '.KOOODDDDDDOOK..',
      '..KOOOOOOOOOK...',
      '.KRRKOOOOOOKK...',
      'KRYRKOODDDDOK...',
      'KRYRKODDDDDOK...',
      '.KRRKOOOOOOOK...',
      '..KKODDDDDOKK...',
      '...KOOK.KOOK....',
      '...KDDK.KDDK....',
      '...KKK...KKK....',
    ],
    side: [
      '....KK..KK......',
      '...KOYKKYOK.....',
      '...KOMKKMOK.....',
      '...KOOOOOOK.....',
      '..KOOOOOOOOK....',
      '..KOOOWKOOOK....',
      '..KOOOKOKOOK....',
      '..KDDMMMMOK.....',
      'KK.KMMMMMOK.....',
      'KRYKOOOOOOKK....',
      'KRYRKODDDDOK....',
      '.KRRKOOOOOK.....',
      '..KKODDDDOK.....',
      '....KOOK.KOOK...',
      '....KDDK.KDDK...',
      '....KKK...KKK...',
    ],
  },

  voltchu: {
    width: 16,
    height: 16,
    palette: {
      K: '#0F172A',
      G: '#FACC15', // electric gold
      S: '#CA8A04', // ochre shade
      L: '#FEF08A', // bright pale spark
      R: '#EF4444', // electric red cheeks
      W: '#FFFFFF',
    },
    down: [
      '.KK........KK...',
      '.KGGK....KGGK...',
      '.KGGK....KGGK...',
      '..KGGKKKKGGK....',
      '..KGGGGGGGGK....',
      '.KGGGWKGGGWGGK..',
      '.KGKGKGGGGKGKK..',
      '.KRRGGGGGGGRRK..',
      '..KKGLLLLLGKK...',
      '..KGGGGGGGGGK...',
      '.KGGKGGGGGKGGK..',
      '.KSSKGGGGGKSSK..',
      '..KKGSSSSSGKK...',
      '...KGGK.KGGK....',
      '...KSSK.KSSK....',
      '...KKK...KKK....',
    ],
    up: [
      '.KK........KK...',
      '.KKGK....KGKK...',
      '.KGGK....KGGK...',
      '..KGGKKKKGGK....',
      '..KSSSSSSSSK....',
      '.KSSSSSSSSSSSK..',
      '.KGGGGSSSSGGGK..',
      '..KGGGGGGGGGGK..',
      'KK.KSSSSSSSSK...',
      'KLLKGGGGGGGGK...',
      '.KKLKKGGGGGGK...',
      '..KLLKSSSSSSK...',
      '...KKGSSSSSGK...',
      '...KGGK.KGGK....',
      '...KSSK.KSSK....',
      '...KKK...KKK....',
    ],
    side: [
      '....KK..KK......',
      '...KKGKKGGK.....',
      '...KGGKKGGK.....',
      '....KGGGGGGK....',
      '...KGGGGGGGGK...',
      '...KGGGGWKGGK...',
      '...KGGGGKGGGK...',
      'KK..KGGGGRRGK...',
      'KLLK.KLLLLGGK...',
      '.KKLKKGGGGGGK...',
      '..KLLKGGGGGGK...',
      '...KKKSSSSSGK...',
      '....KGGGGGGK....',
      '....KGGK.KGGK...',
      '....KSSK.KSSK...',
      '....KKK...KKK...',
    ],
  },

  aquafin: {
    width: 16,
    height: 16,
    palette: {
      K: '#0F172A',
      B: '#0EA5E9', // cerulean scales
      D: '#0369A1', // deep cobalt shade
      C: '#67E8F9', // cyan fin crest
      P: '#E0F2FE', // pearl collar/belly
      W: '#FFFFFF',
    },
    down: [
      '.....K..KK......',
      '....KCKKCCK.....',
      '....KCCKCCK.....',
      '...KBBBBBBBK....',
      '..KBBBBBBBBBK...',
      '..KBWKBKBBWKBK..',
      '..KBKKBBBBKKBK..',
      '..KBBBDDDDDBBK..',
      '..KKPPPPPPPKK...',
      '.KCKPPPPPPPKCK..',
      '.KCKBBBBBBBKCK..',
      '..KKBDDDDDBKK...',
      '...KBBBBBBBK....',
      '...KBBK.KBBK....',
      '...KDDK.KDDK....',
      '...KKK...KKK....',
    ],
    up: [
      '.....K..KK......',
      '....KCKKCCK.....',
      '....KCCKCCK.....',
      '...KDDDDDDDK....',
      '..KDDDDDDDDDK...',
      '..KDDDCCCCDDDK..',
      '..KBBBCCCCBBBK..',
      '...KBBBBBBBBK...',
      '..KCKBDDDDDBK...',
      '.KCCKBDDDDDBK...',
      '.KCCKBBBBBBBK...',
      '..KKKBDDDDDBK...',
      '...KBBBBBBBK....',
      '...KBBK.KBBK....',
      '...KDDK.KDDK....',
      '...KKK...KKK....',
    ],
    side: [
      '.....KKKK.......',
      '....KCCCCK......',
      '....KCCBBK......',
      '...KBBBBBBBK....',
      '..KBBBBBBBBBK...',
      '..KBBBBWKBKK....',
      '..KBBBBKKBBK....',
      '..KDDPPPPBBK....',
      'KK.KPPPPPPBK....',
      'KCKKBBBBBBBK....',
      'KCCKDDDDDDBK....',
      '.KKKBBBBBBK.....',
      '...KDDDDDBK.....',
      '....KBBK.KBBK...',
      '....KDDK.KDDK...',
      '....KKK...KKK...',
    ],
  },

  leaflynx: {
    width: 16,
    height: 16,
    palette: {
      K: '#0F172A',
      E: '#22C55E', // emerald fur
      D: '#15803D', // deep forest green
      L: '#BEF264', // lime leaf tip
      M: '#4ADE80', // bright leaf mantle
      W: '#FFFFFF',
      Y: '#FACC15', // lynx eye gold
    },
    down: [
      '.KK........KK...',
      '.KELK....KLEK...',
      '.KEEK....KEEK...',
      '..KEEKKKKEEK....',
      '..KEEEEEEEEK....',
      '.KEEEYKEEEYEEK..',
      '.KEEKKEEEEKKEK..',
      '.KEEDDDDDDDEEK..',
      '.KKMMMMMMMMMKK..',
      'KLMKDDDDDDDKMLK.',
      'KLLKEEEEEEEKEEK.',
      '.KKKEEEEEEEKDDK.',
      '..KKEDDDDDDEKK..',
      '...KEEK.KEEK....',
      '...KDDK.KDDK....',
      '...KKK...KKK....',
    ],
    up: [
      '.KK........KK...',
      '.KDDK....KDDK...',
      '.KEDK....KDEK...',
      '..KDDKKKKDDK....',
      '..KDDDDDDDDK....',
      '.KDDDDDDDDDDDK..',
      '.KMMDDDDDDMMMK..',
      '..KMMMMMMMMMK...',
      '.KLLKDDDDDDDK...',
      'KLMKDDDDDDDDK...',
      'KLLKEEEEEEEEK...',
      '.KKKEDDDDDDEK...',
      '..KKEDDDDDDEK...',
      '...KEEK.KEEK....',
      '...KDDK.KDDK....',
      '...KKK...KKK....',
    ],
    side: [
      '....KK..KK......',
      '...KELKKLEK.....',
      '...KEEKKEEK.....',
      '...KEEEEEEK.....',
      '..KEEEEEEEEK....',
      '..KEEEYKEEEK....',
      '..KEEEKEEEEK....',
      '..KDDMMMMMEK....',
      'KK.KMMMMMMEK....',
      'KLMKEEEEEEKK....',
      'KLLKEDDDDDEK....',
      '.KKKEEEEEEK.....',
      '...KDDDDDEK.....',
      '....KEEK.KEEK...',
      '....KDDK.KDDK...',
      '....KKK...KKK...',
    ],
  },
};

const FIGHTER_MEGA: Record<FighterId, PixelSpriteTemplate> = {
  pyrofox: {
    width: 20,
    height: 20,
    palette: {
      K: '#0F172A',
      A: '#292524', // obsidian mega armor
      O: '#F97316', // ember trim
      C: '#38BDF8', // blue-cyan X flames
      Y: '#FDE047', // golden mega crest
      R: '#EF4444', // crimson chest rune
      W: '#FFFFFF',
    },
    down: [
      '........KKKK........',
      '...KK..KYYYYK..KK...',
      '..KCCK.KYAAYK.KCCK..',
      '..KAAK.KAAAAK.KAAK..',
      '..KAAKKKKKKKKKKAAK..',
      '...KAAAAAAAAAAAAK...',
      '..KAAAWCKAAKWCAAAK..',
      '..KAAAKCKAAKCKAAAK..',
      '.KCKAAOORRRROOAAKCK.',
      'KCYCKAARRRRRRAAKCYCK',
      'KCCKKAOOOOOOOOAKKCCK',
      '.KKKAAOOOOOOOOAAKKK.',
      '..KKKAAARRRRAAAKKK..',
      '...KAAAAOOOOAAAAK...',
      '...KAAKKKKKKKKAAK...',
      '....KAAK....KAAK....',
      '....KOOK....KOOK....',
      '....KAAK....KAAK....',
      '....KKK......KKK....',
      '....................',
    ],
    up: [
      '........KKKK........',
      '...KK..KYYYYK..KK...',
      '..KCCK.KYAAYK.KCCK..',
      '..KAAK.KAAAAK.KAAK..',
      '..KAAKKKKKKKKKKAAK..',
      '...KAAAAAAAAAAAAK...',
      '..KAAACCCCCCCCAAAK..',
      '..KAAAOCCCCCCOOAAK..',
      '.KCKAAAAAAAAAAAAKCK.',
      'KCYCKAAOOOOOOAAKCYCK',
      'KCCCKAAOOOOOOAAKCCCK',
      '.KCCKAAAAAAAAAAKCCK.',
      '..KKKAAOOOOOOAAKKK..',
      '...KAAAAAAAAAAAAK...',
      '...KAAKKKKKKKKAAK...',
      '....KAAK....KAAK....',
      '....KOOK....KOOK....',
      '....KAAK....KAAK....',
      '....KKK......KKK....',
      '....................',
    ],
    side: [
      '.......KKKK.........',
      '.....KKYYYYKK.......',
      '....KCCKAAKCCK......',
      '....KAAKAAKAAK......',
      '....KAAAAAAAAK......',
      '...KAAAAAAAAAAK.....',
      '...KAAAAWCKAAAK.....',
      '..KKAAAAKCKAAAK.....',
      'KCCCKAARRRRAAAK.....',
      'KCYCKAOOOOOAAAK.....',
      'KCCCKAAOOOOAAAKK....',
      '.KCCKKAAAAAAAACK....',
      '..KKKAAOOOOAAKCK....',
      '....KAAAAAAAAKK.....',
      '....KAAKKKKAAK......',
      '.....KAAK..KAAK.....',
      '.....KOOK..KOOK.....',
      '.....KAAK..KAAK.....',
      '.....KKK....KKK.....',
      '....................',
    ],
  },

  voltchu: {
    width: 20,
    height: 20,
    palette: {
      K: '#0F172A',
      G: '#FACC15',
      Y: '#FEF08A', // supercharged white-gold
      A: '#D97706', // amber trim
      C: '#38BDF8', // plasma cyan sparks
      R: '#EF4444',
      W: '#FFFFFF',
    },
    down: [
      '.KK......KK......KK.',
      '.KCK....KYYK....KCK.',
      '.KGGK...KGGK...KGGK.',
      '..KGGKKKGGGGKKKGGK..',
      '..KGGGGGGGGGGGGGGK..',
      '..KGGGGYYYYYYGGGGK..',
      '.KGGGGWCKGGKCWGGGGK.',
      '.KGGKKKGGGGGGKKKGGK.',
      '.KCRGGGGGGGGGGGGRCK.',
      'KCCKGGYYYYYYYYGGKCCK',
      '.KKKGGYCCCCCCYGGKKK.',
      '..KGGGGYYYYYYGGGGK..',
      '..KAAAAGGGGGAAAAAK..',
      '...KGGGGGGGGGGGGK...',
      '...KGGKKKKKKKKGGK...',
      '....KGGK....KGGK....',
      '....KAAK....KAAK....',
      '....KKK......KKK....',
      '....................',
      '....................',
    ],
    up: [
      '.KK......KK......KK.',
      '.KCK....KYYK....KCK.',
      '.KGGK...KGGK...KGGK.',
      '..KGGKKKGGGGKKKGGK..',
      '..KAAAAAAAAAAAAAAK..',
      '..KAAACCCCCCCAAAAK..',
      '.KGGGGCCCCCCCCGGGGK.',
      '.KGGGGGGGGGGGGGGGGK.',
      'KK.KGGAAAAAAAAAGGKK.',
      'KCCKGGGGGGGGGGGGKCCK',
      'KYYCKGGGAAAAAGGGKCYY',
      '.KKCKKGGGGGGGGGGKCK.',
      '...KGGAAAAAAAAAGGK..',
      '...KGGGGGGGGGGGGK...',
      '...KGGKKKKKKKKGGK...',
      '....KGGK....KGGK....',
      '....KAAK....KAAK....',
      '....KKK......KKK....',
      '....................',
      '....................',
    ],
    side: [
      '.....KK..KK..KK.....',
      '....KCKKYYKKGGK.....',
      '....KGGKGGKKGGK.....',
      '.....KGGGGGGGGK.....',
      '....KGGGGGGGGGGK....',
      '....KGGGGGWCKGGK....',
      '....KGGGGGKCKGGK....',
      'KK..KGGGGGGGGRCK....',
      'KCCK.KGGGYYYYGGK....',
      'KYYCKKGGCCCCCCGK....',
      '.KKCKKGGGGYYYYGK....',
      '..KCCKGGGGGGGGK.....',
      '...KKKAAAAAAAAGK....',
      '....KGGGGGGGGGGK....',
      '.....KGGKKKKGGK.....',
      '.....KGGK..KGGK.....',
      '.....KAAK..KAAK.....',
      '.....KKK....KKK.....',
      '....................',
      '....................',
    ],
  },

  aquafin: {
    width: 20,
    height: 20,
    palette: {
      K: '#0F172A',
      B: '#1D4ED8', // royal sapphire armor
      C: '#67E8F9', // glowing hydro fins
      S: '#0EA5E9', // bright sea blue
      Y: '#FDE047', // golden trident crown
      P: '#E0F2FE',
      W: '#FFFFFF',
    },
    down: [
      '......KK.KK.KK......',
      '.....KYYKYYKYYK.....',
      '.....KCCKYYKCCK.....',
      '....KBBBBBBBBBBK....',
      '...KBBBBBBBBBBBBK...',
      '...KBBWCKBBKCWBBK...',
      '...KBBKCKBBKCKBBK...',
      '..KCCBBBSSSSBBBCCK..',
      '.KCCCKPPPPPPPPKCCCK.',
      'KCCCKPPYYYYYYPPKCCCK',
      '.KKKBBPPPPPPPPBBKKK.',
      '..KKBBSSSSSSSSBBKK..',
      '...KBBBBBBBBBBBBK...',
      '...KBBSSSSSSSSBBK...',
      '...KBBKKKKKKKKBBK...',
      '....KBBK....KBBK....',
      '....KSSK....KSSK....',
      '....KKK......KKK....',
      '....................',
      '....................',
    ],
    up: [
      '......KK.KK.KK......',
      '.....KYYKYYKYYK.....',
      '.....KCCKYYKCCK.....',
      '....KSSSSSSSSSSK....',
      '...KSSSSSSSSSSSSK...',
      '...KSSCCCCCCCCSSK...',
      '..KCCBBBBBBBBBBCCK..',
      '.KCCCKBBCCCCBBKCCCK.',
      'KCCCKBBBCCCCBBBKCCCK',
      '.KKKBBBBBBBBBBBBKKK.',
      '..KKBBSSSSSSSSBBKK..',
      '...KBBBBBBBBBBBBK...',
      '...KBBSSSSSSSSBBK...',
      '...KBBKKKKKKKKBBK...',
      '....KBBK....KBBK....',
      '....KSSK....KSSK....',
      '....KKK......KKK....',
      '....................',
      '....................',
      '....................',
    ],
    side: [
      '.....KK.KK.KK.......',
      '....KYYKYYKCCK......',
      '....KCCKBBBBBK......',
      '...KBBBBBBBBBBK.....',
      '..KBBBBBBBBBBBBK....',
      '..KBBBBBWCKBBBBK....',
      '..KBBBBBKCKBBBBK....',
      'KK.KSSSSPPPPPPBK....',
      'KCCKSSPPYYYYPPBK....',
      'KCCCKBPPPPPPPPBK....',
      '.KKCKKBBBBBBBBBK....',
      '..KCCKSSSSSSSSBK....',
      '...KKKBBBBBBBBK.....',
      '....KBBKKKKKKBBK....',
      '.....KBBK..KBBK.....',
      '.....KSSK..KSSK.....',
      '.....KKK....KKK.....',
      '....................',
      '....................',
      '....................',
    ],
  },

  leaflynx: {
    width: 20,
    height: 20,
    palette: {
      K: '#0F172A',
      E: '#16A34A', // ancient emerald
      D: '#14532D', // deep pine
      L: '#BEF264', // glowing lime blade
      Y: '#FDE047', // golden solar flower crown
      M: '#4ADE80',
      W: '#FFFFFF',
    },
    down: [
      '..KK....KKKK....KK..',
      '.KELLK.KYYYYK.KLLEK.',
      '.KEEEK.KYEEYK.KEEEK.',
      '..KEEKKKEEEEKKKEEK..',
      '..KEEEEEEEEEEEEEEK..',
      '.KEEEWYKEEEEKYWEEEK.',
      '.KEEEKKKEEEEKKKEEEK.',
      '.KEEDDDMMMMMMDDDEEK.',
      'KLLKMMMMYYYYMMMMKLLK',
      'KLMKMMYYYYYYYYMMKMLK',
      'KLLKDDDDMMMMDDDDKLLK',
      '.KKKEEEEEEEEEEEEKKK.',
      '..KKEEDDDDDDDDEEKK..',
      '...KEEEEEEEEEEEEK...',
      '...KEEKKKKKKKKKEK...',
      '....KEEK....KEEK....',
      '....KDDK....KDDK....',
      '....KKK......KKK....',
      '....................',
      '....................',
    ],
    up: [
      '..KK....KKKK....KK..',
      '.KELLK.KYYYYK.KLLEK.',
      '.KDDDK.KYDDYK.KDDDK.',
      '..KDDKKKDDDDKKKDDK..',
      '..KDDDDDDDDDDDDDDK..',
      '.KDDDMMMMMMMMMMDDDK.',
      '.KDDMMMMMMMMMMMMDDK.',
      'KLLKDDDDDDDDDDDDKLLK',
      'KLMKDDDDYYYYDDDDKMLK',
      'KLLKEEEEEEEEEEEEKLLK',
      '.KKKEDDDDDDDDDDEKKK.',
      '..KKEEEEEEEEEEEEKK..',
      '...KDDDDDDDDDDDDK...',
      '...KEEKKKKKKKKKEK...',
      '....KEEK....KEEK....',
      '....KDDK....KDDK....',
      '....KKK......KKK....',
      '....................',
      '....................',
      '....................',
    ],
    side: [
      '....KK..KKKK..KK....',
      '...KELLKYYYYKLEK....',
      '...KEEEKYYYYKEEK....',
      '....KEEEEEEEEKK.....',
      '...KEEEEEEEEEEEK....',
      '...KEEEWYKEEEEEK....',
      '...KEEEKKKEEEEEK....',
      'KK..KDDMMMMMMMEK....',
      'KLLK.KMMYYYYMMEK....',
      'KLMKKKMMYYYYMMEK....',
      'KLLKDDDDMMMMDDEK....',
      '.KKKEEEEEEEEEEEK....',
      '..KKEEDDDDDDDDEK....',
      '...KEEEKKKKKKEEK....',
      '....KEEK...KEEK.....',
      '....KDDK...KDDK.....',
      '....KKK.....KKK.....',
      '....................',
      '....................',
      '....................',
    ],
  },
};

const BOSS_MAGMA_TITAN: Record<'p1' | 'p2', PixelSpriteTemplate> = {
  p1: {
    width: 24,
    height: 24,
    palette: {
      K: '#0F172A',
      B: '#292524', // obsidian armor
      D: '#44403C', // stone highlight
      O: '#F97316', // molten magma core
      Y: '#FDE047', // horn & fierce eye
      R: '#DC2626', // lava vein
    },
    down: [
      '.KK..................KK.',
      '.KYYK..............KYYK.',
      '..KYYK....KKKK....KYYK..',
      '..KBYKK..KBBBBK..KKYBK..',
      '...KBBBKBBBBBBBBKBBBK...',
      '..KBBBBDDDDDDDDDDBBBBK..',
      '.KDBBBDDDDDDDDDDDDBBBDK.',
      'KDBBBKYYKBBBBBBKYYKBBBDK',
      'KDBBBKYOKBBRRBBKOYKBBBDK',
      'KDBBKKBBBBROORBBBBKKBBDK',
      '.KKKBBBBBROOOORBBBBBKKK.',
      '..KBBBBBRROYYOORRBBBBBK.',
      '..KBBBBRROYYYYOORRBBBBK.',
      '.KDBBBBROOYYYYOORBBBBBDK',
      '.KDBBBBBRROOORRBBBBBBBDK',
      '.KBBBBBBDDRRRRDDBBBBBBBK',
      '..KBBBBBBBBBBBBBBBBBBBK.',
      '..KBBDDDDKKKKKKKKDDDDBK.',
      '...KBBBDK........KDBBBK.',
      '...KOOOK..........KOOOK.',
      '...KBBBK..........KBBBK.',
      '...KKKK............KKKK.',
      '........................',
      '........................',
    ],
    up: [],
    side: [],
  },
  p2: {
    width: 24,
    height: 24,
    palette: {
      K: '#0F172A',
      B: '#1C1917',
      D: '#7C2D12', // superheated obsidian
      O: '#EF4444', // raging crimson magma
      Y: '#FEF08A', // white-hot eye/core
      R: '#FB923C', // blazing wing flames
    },
    down: [
      'KK....................KK',
      'KYYK................KYYK',
      'KRYK......KKKK......KYRK',
      '.KRYKK..KKRRRRKK..KKYRK.',
      '.KRBBBKBRRRRRRRRBKBBBKR.',
      'KRBBBBDDDDDDDDDDDDBBBBRK',
      'KRBBBDDDDDDDDDDDDDDBBBRK',
      'KDBBBKYYKBBBBBBKYYKBBBDK',
      'KDBBBKYYKBROORBKYYKBBBDK',
      'KDBBKKBBBBOYYOOBBBKKBBDK',
      '.KKKBBBBBROYYOORBBBBKKK.',
      '..KBBBBBRROYYOORRBBBBBK.',
      '..KBBBBRROYYYYOORRBBBBK.',
      '.KDBBBBROOYYYYOORBBBBBDK',
      '.KDBBBBBRROOORRBBBBBBBDK',
      '.KBBBBBBDDRRRRDDBBBBBBBK',
      '..KBBBBBBBBBBBBBBBBBBBK.',
      '..KBBDDDDKKKKKKKKDDDDBK.',
      '...KBBBDK........KDBBBK.',
      '...KYYYK..........KYYYK.',
      '...KOOOK..........KOOOK.',
      '...KKKK............KKKK.',
      '........................',
      '........................',
    ],
    up: [],
    side: [],
  },
};

const WILD_SPRITES: Record<WildEnemyArchetype, PixelSpriteTemplate> = {
  chaser: {
    width: 16,
    height: 16,
    palette: {
      K: '#0F172A',
      R: '#E11D48',
      D: '#9F1239',
      Y: '#FEF08A',
      P: '#FDA4AF',
    },
    down: [
      '..KK........KK..',
      '.KPPK......KPPK.',
      '.KRRK......KRRK.',
      '..KRRKKKKKKRRK..',
      '..KRRRRRRRRRRK..',
      '.KRRRRRRRRRRRRK.',
      '.KRRRYKRRKYRRRK.',
      '.KRRRKKRRKKRRRK.',
      '.KRRRRDDDDDRRRK.',
      '..KKRRRRRRRRKK..',
      '..KRRKRRRRKRRK..',
      '..KDDKDDDDKDDK..',
      '...KKKRRRRKKK...',
      '....KRRK.KRRK...',
      '....KDDK.KDDK...',
      '....KKK...KKK...',
    ],
    up: [],
    side: [],
  },
  bomber: {
    width: 16,
    height: 16,
    palette: {
      K: '#0F172A',
      V: '#7C3AED',
      D: '#4C1D95',
      Y: '#FDE047',
      L: '#C4B5FD',
    },
    down: [
      '......KKKK......',
      '.....KYYYYK.....',
      '...KKKLLLLKKK...',
      '..KVVVVVVVVVVK..',
      '.KLVVVVVVVVVVLK.',
      'KKVVVVVVVVVVVVKK',
      'KYVVVYKVVKYVVVYK',
      'KKVVVKKVVKKVVVKK',
      '.KVVVDDDDDDVVVK.',
      '.KLVVDDDDDDVVLK.',
      '..KVVVVVVVVVVK..',
      '...KKDDDDDDKK...',
      '....KVVKKVVK....',
      '....KDDKKDDK....',
      '....KKK..KKK....',
      '................',
    ],
    up: [],
    side: [],
  },
  dasher: {
    width: 16,
    height: 16,
    palette: {
      K: '#0F172A',
      C: '#0284C7',
      L: '#38BDF8',
      Y: '#FACC15',
      W: '#FFFFFF',
    },
    down: [
      '......KKKK......',
      '.....KLLLLK.....',
      '....KLCCCCLK....',
      '...KCCCCCCCCK...',
      '..KCCYCCCCYCCK..',
      '.KCCCKCCCCKCCCK.',
      'KLLCCCCCCCCCCLLK',
      'KYYCCCCCCCCCCYYK',
      '.KKCCWWWWWWCCKK.',
      '..KCCCCCCCCCCK..',
      '..KCCKCCCCKCCK..',
      '...KKKCCCCKKK...',
      '....KCCKKCCK....',
      '....KLLKKLLK....',
      '....KKK..KKK....',
      '................',
    ],
    up: [],
    side: [],
  },
};

const spriteCache = new Map<string, HTMLCanvasElement>();

function bakePixelCanvas(
  rows: string[],
  width: number,
  height: number,
  palette: SpritePalette,
  flipX: boolean,
  strideFrame: 0 | 1,
  hitFlash: boolean
): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || rows.length === 0) return null;
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (!ctx) return null;

  // Find lowest row that actually contains non-empty ink pixels so trailing blank rows don't break stride animation
  let lastInkY = height - 1;
  while (lastInkY > 0 && (!rows[lastInkY] || !/[^.]/.test(rows[lastInkY]))) {
    lastInkY--;
  }

  for (let y = 0; y < rows.length && y < height; y++) {
    const row = rows[y];
    const isFootZone = strideFrame === 1 && y >= lastInkY - 2 && y <= lastInkY;

    for (let x = 0; x < row.length && x < width; x++) {
      const ch = row[x];
      if (ch === '.' || !palette[ch]) continue;
      const drawX = flipX ? width - 1 - x : x;
      const liftLeftFoot = isFootZone && drawX < width / 2 ? -1 : 0;
      const finalY = Math.max(0, Math.min(height - 1, y + liftLeftFoot));
      ctx.fillStyle = hitFlash ? (ch === 'K' ? '#0F172A' : '#FFFFFF') : palette[ch];
      ctx.fillRect(drawX, finalY, 1, 1);
    }
  }
  return off;
}

export function getFighterPixelCanvas(
  fighterId: FighterId,
  isMega: boolean,
  facing: Direction,
  strideFrame: 0 | 1,
  hitFlash: boolean
): HTMLCanvasElement | null {
  const bank = isMega ? FIGHTER_MEGA[fighterId] : FIGHTER_NORMAL[fighterId];
  const dirKey = facing === 'up' ? 'up' : facing === 'down' ? 'down' : 'side';
  const flipX = facing === 'left';
  const cacheKey = `fighter:${fighterId}:${isMega ? 'mega' : 'norm'}:${facing}:${strideFrame}:${hitFlash ? 1 : 0}`;

  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;

  const rows = bank[dirKey];
  const baked = bakePixelCanvas(rows, bank.width, bank.height, bank.palette, flipX, strideFrame, hitFlash);
  if (baked) spriteCache.set(cacheKey, baked);
  return baked;
}

export function getBossPixelCanvas(
  phase: 1 | 2,
  strideFrame: 0 | 1,
  hitFlash: boolean
): HTMLCanvasElement | null {
  const tpl = phase === 2 ? BOSS_MAGMA_TITAN.p2 : BOSS_MAGMA_TITAN.p1;
  const cacheKey = `boss:${phase}:${strideFrame}:${hitFlash ? 1 : 0}`;
  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;

  const baked = bakePixelCanvas(tpl.down, tpl.width, tpl.height, tpl.palette, false, strideFrame, hitFlash);
  if (baked) spriteCache.set(cacheKey, baked);
  return baked;
}

export function getWildEnemyPixelCanvas(
  archetype: WildEnemyArchetype,
  facing: Direction,
  strideFrame: 0 | 1,
  hitFlash: boolean
): HTMLCanvasElement | null {
  const tpl = WILD_SPRITES[archetype];
  const flipX = facing === 'left';
  const cacheKey = `wild:${archetype}:${flipX ? 'L' : 'R'}:${strideFrame}:${hitFlash ? 1 : 0}`;
  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;

  const baked = bakePixelCanvas(tpl.down, tpl.width, tpl.height, tpl.palette, flipX, strideFrame, hitFlash);
  if (baked) spriteCache.set(cacheKey, baked);
  return baked;
}
