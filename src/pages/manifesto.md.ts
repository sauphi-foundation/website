import type { APIRoute } from 'astro';
import source from '../content/manifesto.md?raw';

export const GET: APIRoute = () => new Response(source);
