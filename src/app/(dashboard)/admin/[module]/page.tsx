import ModuleOverviewClient from './ModuleOverviewClient';

export function generateStaticParams() {
  return [
    { module: 'football' },
    { module: 'tourism' },
    { module: 'marketplace' },
    { module: 'accommodation' },
    { module: 'transport' },
    { module: 'events' },
    { module: 'community' },
    { module: 'opportunities' },
    { module: 'advertisements' },
    { module: 'subscriptions' },
    { module: 'payments' },
    { module: 'notifications' },
    { module: 'content' },
    { module: 'administration' },
  ];
}

export default function ModuleOverviewPage({
  params,
}: {
  params: { module: string };
}) {
  return <ModuleOverviewClient module={params.module} />;
}