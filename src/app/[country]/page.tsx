import { Page, allCountryParams, meta, resolve } from '../page-parts.tsx';

type P = { params: Promise<{ country: string }> };
export const dynamicParams = false;
export const generateStaticParams = allCountryParams;
export const generateMetadata = async ({ params }: P) => meta(resolve((await params).country));
export default async function CountryPage({ params }: P) { return <Page w={resolve((await params).country)} />; }
