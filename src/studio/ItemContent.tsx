// Draws anything that can be placed on a card: a sticker, the user's photo or their own text.
import { Image, Text, View } from 'react-native';

import { fontFamily } from '@/constants/fonts';
import { Sticker } from '@/stickers/Sticker';
import type { PhotoFrame, PlacedPhoto, PlacedSticker, PlacedText, TextStyleId } from '@/store/types';
import { photoUri } from './photos';

export const PHOTO_FRAMES: PhotoFrame[] = ['polaroid', 'rounded', 'circle', 'plain'];

export const TEXT_STYLES: { id: TextStyleId; label: string; bg?: string }[] = [
  { id: 'plain', label: 'Just text' },
  { id: 'bubble', label: 'Bubble', bg: '#ffffff' },
  { id: 'note', label: 'Sticky note', bg: '#fff1a8' },
  { id: 'pink', label: 'Pink label', bg: '#ffd6e2' },
  { id: 'lilac', label: 'Lilac label', bg: '#e4dbff' },
  { id: 'mint', label: 'Mint label', bg: '#d6f3e2' },
  { id: 'dark', label: 'Dark label', bg: '#2f3557' },
];

function Photo({ photo, size }: { photo: PlacedPhoto; size: number }) {
  // The longer side is a bit over twice a sticker, whatever the photo's shape.
  const long = size * 2.2;
  const circle = photo.frame === 'circle';
  const ratio = circle ? 1 : Math.min(3, Math.max(1 / 3, photo.ratio));
  const width = ratio >= 1 ? long : long * ratio;
  const height = width / ratio;
  const polaroid = photo.frame === 'polaroid';
  const border = size * 0.09;
  return (
    <View
      style={
        polaroid
          ? { backgroundColor: '#ffffff', padding: border, paddingBottom: border * 3.5, boxShadow: '0px 2px 6px rgba(0,0,0,0.25)' }
          : undefined
      }>
      <Image
        source={{ uri: photoUri(photo.file) }}
        accessibilityLabel="Your photo"
        resizeMode="cover"
        style={{ width, height, borderRadius: circle ? width / 2 : photo.frame === 'rounded' ? size * 0.28 : 0 }}
      />
    </View>
  );
}

function TextBox({ text, size }: { text: PlacedText; size: number }) {
  const style = TEXT_STYLES.find((s) => s.id === text.style) ?? TEXT_STYLES[0];
  const note = text.style === 'note';
  return (
    <View
      style={{
        maxWidth: size * 3.8,
        backgroundColor: style.bg,
        paddingHorizontal: size * (style.bg ? 0.2 : 0.04),
        paddingVertical: size * (style.bg ? 0.12 : 0.02),
        borderRadius: note ? size * 0.04 : size * 0.22,
        ...(style.bg ? { boxShadow: '0px 1px 4px rgba(0,0,0,0.2)' } : null),
      }}>
      <Text
        allowFontScaling={false}
        style={{ fontFamily: fontFamily(text.fontId), fontSize: size * 0.3, lineHeight: size * 0.42, color: text.color, textAlign: 'center' }}>
        {text.value}
      </Text>
    </View>
  );
}

export function ItemContent({ item, size }: { item: PlacedSticker; size: number }) {
  if (item.photo) return <Photo photo={item.photo} size={size} />;
  if (item.text) return <TextBox text={item.text} size={size} />;
  return <Sticker id={item.stickerId} size={size} />;
}
