import type {Metadata} from 'next';
import '@/styles/components/gifting.css';
import GiftingStudioForm from '@/components/admin/GiftingStudioForm';
import {getGiftingStudio} from '@/lib/gifting';
export const metadata:Metadata={title:'Gifting Studio'};
export default async function GiftingAdminPage(){const result=await getGiftingStudio();return <GiftingStudioForm initial={result.settings} storageAvailable={result.storageAvailable} />;}
