<script setup>
import SectionLead from '../../.vitepress/theme/SectionLead.vue'
import MemberDirectory from '../../.vitepress/theme/MemberDirectory.vue'
import { data as people } from '../../.vitepress/data/portraits.data.ts'
const count = people.filter(member => !member.sub).length
</script>

<SectionLead art="people">

# Members

SiiWay 团队目前有 {{ count }} 位成员（按加入时间排序）：

</SectionLead>

<MemberDirectory />
