import { useWorkspace } from '../store';
import { Explorer } from '../panels/Explorer';
import { Generate } from '../panels/Generate';
import { Stub } from '../panels/Stub';
import { Students } from '../panels/Students';
import { Presets } from '../panels/Presets';

export function SideBar() {
  const activePanel = useWorkspace((s) => s.activePanel);

  return (
    <aside className="sidebar">
      {activePanel === 'explorer' && <Explorer />}
      {activePanel === 'generate' && <Generate />}
      {activePanel === 'presets'  && <Presets />}
      {activePanel === 'students' && <Students />}
      {activePanel === 'search'   && <Stub title="검색"      hint="전체 워크스페이스 텍스트 / 지문 / 단어 검색. Ver 1.0 §8.2에서 구현 예정." />}
      {activePanel === 'market'   && <Stub title="컨텐츠 마켓" hint="강사 간 Preset · 문항팩 거래. Ver 1.0 이후 옵션." />}
    </aside>
  );
}
