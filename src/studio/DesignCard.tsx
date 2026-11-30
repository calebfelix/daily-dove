import type { ReactNode, Ref } from 'react';
import { Text, View } from 'react-native';

import { fontFamily } from '@/constants/fonts';
import { cardLabel, cardText, translationShort } from '@/data/bible';
import type { Design } from '@/store/types';
import { BackgroundArt } from './backgrounds';

/** All sizes are designed for a card this wide and scaled to the real width. */
export const CARD_BASE_WIDTH = 360;
export const CARD_RATIO = 1.25;
export const STICKER_BASE_SIZE = 72;

export type CardRef = React.ComponentRef<typeof View>;

/** The verse card itself. Stickers are passed as children so the editor can make them draggable. */
type Props = { design: Design; width: number; children?: ReactNode; rounded?: boolean; ref?: Ref<CardRef> };

export function DesignCard({ design, width, children, rounded = true, ref }: Props) {
    const k = width / CARD_BASE_WIDTH;
    const family = fontFamily(design.fontId);
    const size = design.textSize * k;
    return (
      <View ref={ref} collapsable={false} style={{ width, height: width * CARD_RATIO, overflow: 'hidden', borderRadius: rounded ? 20 * k : 0 }}>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}>
          <BackgroundArt id={design.backgroundId} />
        </View>
        <View pointerEvents="none" style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 * k, gap: 12 * k }}>
          {/* A single verse shrinks to fit. Several verses use the size chosen in the editor. */}
          <Text allowFontScaling={false} adjustsFontSizeToFit={!design.verses} numberOfLines={design.verses ? undefined : 13} style={{ fontFamily: family, fontSize: size, lineHeight: size * 1.35, color: design.textColor, textAlign: 'center' }}>
            {cardText(design.translation, design.verseKey, design.verses)}
          </Text>
          <Text allowFontScaling={false} style={{ fontFamily: family, fontSize: Math.max(12, design.textSize * 0.65) * k, color: design.textColor, opacity: 0.85 }}>
            {cardLabel(design.verseKey, design.verses)} · {translationShort(design.translation)}
          </Text>
        </View>
        {children}
      </View>
    );
}
