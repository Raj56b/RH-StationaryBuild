import { useLocation } from 'react-router-dom';
import VoxelDunes from './VoxelDunes';

/*
 * BookReady's site background: the reusable VoxelDunes (see that file to use it elsewhere),
 * full strength on the home page and softer behind forms and dashboards. `field-bg` lets
 * index.css give page text a soft shadow while it is on screen; `no-print` keeps it off paper.
 */
export default function AnimatedBackground() {
  const { pathname } = useLocation();
  return <VoxelDunes className="field-bg no-print" dim={pathname === '/' ? 1 : 0.6} />;
}
