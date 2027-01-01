import { Link } from 'react-router-dom';
import { useSEO } from '../lib/seo';

export default function NotFound() {
  useSEO('Page not found', 'The page you are looking for does not exist.');
  return (
    <div className="container-x grid min-h-[70vh] place-items-center pt-32 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="h-section mt-4">This page doesn&apos;t exist.</h1>
        <Link to="/" className="btn-primary mt-8">Back to home</Link>
      </div>
    </div>
  );
}
