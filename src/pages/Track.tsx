import { PublicTracker } from '../components/PublicTracker';
import { PageHeader } from '../components/ui';

export default function Track() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageHeader title="Track an order" subtitle="Enter the order code from your confirmation and the phone number you gave us." />
      <PublicTracker />
    </div>
  );
}
