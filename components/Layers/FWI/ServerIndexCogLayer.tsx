import { useEffect } from 'react';
import type { SupplementaryIndexType } from '../../../lib/fwi/supplementaryIndices';
import { CogRasterLayer, preloadCogRaster, supplementaryIndexCogStyle } from '../../Map/layers/Rasters/CogRasterLayer';

export interface ServerIndexLayerProps {
  visible: boolean;
  pane: string;
  boundaryMask?: GeoJSON.FeatureCollection;
  /** Approved daily product chosen on the date timeline. */
  productId?: number | null;
  /** The next timeline product, fetched ahead so playback does not stall. */
  prefetchProductId?: number | null;
  onFrameReady?: (productId: number) => void;
  onLoadingChange?: (loading: boolean) => void;
}

/** Renders one server-computed daily index COG (Angström, GFDI or KBDI). */
export function ServerIndexCogLayer({ type, visible, pane, boundaryMask, productId, prefetchProductId, onFrameReady, onLoadingChange }: ServerIndexLayerProps & { type: SupplementaryIndexType }) {
  useEffect(() => {
    if (!visible || !prefetchProductId || prefetchProductId === productId) return;
    preloadCogRaster(`/api/fire-intelligence/products/${prefetchProductId}/artifact/cog`);
  }, [prefetchProductId, productId, visible]);
  if (!visible || !productId) return null;
  const url = `/api/fire-intelligence/products/${productId}/artifact/cog`;
  return <CogRasterLayer url={url} pane={pane} boundaryMask={boundaryMask} style={supplementaryIndexCogStyle(type)} onLoadingChange={onLoadingChange} onFrameReady={completedUrl => {
    if (completedUrl === url) onFrameReady?.(productId);
  }} />;
}
