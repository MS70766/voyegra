import { VoyageraHeroSlideshow } from '@/components/VoyageraHeroSlideshow';
import { VoyageraVisitorPath } from '@/components/VoyageraVisitorPath';
export default function Index() {
    return (<div className="overflow-x-hidden parallax-bg">
      <VoyageraHeroSlideshow />
      <VoyageraVisitorPath />
    </div>);
}
