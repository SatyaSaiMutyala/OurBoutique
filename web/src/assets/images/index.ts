/**
 * Image registry — the exact photos used in the web design, renamed by content.
 * Always import images from here: `images.looks.redBlouse`, `images.people.priyaSharma`, …
 */
import elegantTrends from './boutiques/elegant-trends.jpg';
import manjuFashionHub from './boutiques/manju-fashion-hub.jpg';
import rituDesignerStudio from './boutiques/ritu-designer-studio.jpg';
import shopInside from './boutiques/shop-inside.jpg';
import sriVani from './boutiques/sri-vani.jpg';
import trendyStitches from './boutiques/trendy-stitches.jpg';

import anarkalis from './categories/anarkalis.jpg';
import blouses from './categories/blouses.jpg';
import gowns from './categories/gowns.jpg';
import kurtiSets from './categories/kurti-sets.jpg';
import lehengas from './categories/lehengas.jpg';
import sareeBlouses from './categories/saree-blouses.jpg';

import fabricBlue from './fabrics/blue.jpg';
import fabricPink from './fabrics/pink.jpg';

import bridalLehenga from './looks/bridal-lehenga.jpg';
import bridePortrait from './looks/bride-portrait.jpg';
import emeraldZariBlouse from './looks/emerald-zari-blouse.jpg';
import festiveAnarkali from './looks/festive-anarkali.jpg';
import goldMaggamBride from './looks/gold-maggam-bride.jpg';
import greenSilkBlouse from './looks/green-silk-blouse.jpg';
import maggamSareeBlouse from './looks/maggam-saree-blouse.jpg';
import pinkChikankari from './looks/pink-chikankari.jpg';
import pinkGown from './looks/pink-gown.jpg';
import pinkKurti from './looks/pink-kurti.jpg';
import redBlouse from './looks/red-blouse.jpg';
import wineGown from './looks/wine-gown.jpg';

import customerElder from './people/customer-elder.jpg';
import customerYoung from './people/customer-young.jpg';
import lakshmiDevi from './people/lakshmi-devi.jpg';
import priyaSharma from './people/priya-sharma.jpg';
import supportAgent from './people/support-agent.jpg';

export const images = {
  boutiques: { elegantTrends, manjuFashionHub, rituDesignerStudio, shopInside, sriVani, trendyStitches },
  categories: { anarkalis, blouses, gowns, kurtiSets, lehengas, sareeBlouses },
  fabrics: { blue: fabricBlue, pink: fabricPink },
  looks: {
    bridalLehenga,
    bridePortrait,
    emeraldZariBlouse,
    festiveAnarkali,
    goldMaggamBride,
    greenSilkBlouse,
    maggamSareeBlouse,
    pinkChikankari,
    pinkGown,
    pinkKurti,
    redBlouse,
    wineGown,
  },
  people: {
    /** Elderly customer ("Amma") — round avatar in the design. */
    customerElder,
    /** Young customer (Sneha R.) — round avatar in the design. */
    customerYoung,
    lakshmiDevi,
    priyaSharma,
    /** Meera from the support team. */
    supportAgent,
  },
} as const;
