import { Image, type ImageSourcePropType } from 'react-native';

/**
 * A file address for a bundled picture (`require('…jpg')`), so it can be stored like a photo you
 * picked. iPhone and Android resolve it with Image.resolveAssetSource, which the web doesn't have;
 * there the picture already carries its address.
 */
export function assetUri(src: ImageSourcePropType): string | undefined {
  if (typeof src === 'string') return src;
  if (src && typeof src === 'object' && !Array.isArray(src) && 'uri' in src && src.uri) return src.uri;
  return typeof Image.resolveAssetSource === 'function' ? Image.resolveAssetSource(src)?.uri : undefined;
}
