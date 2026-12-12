<script setup>
import SectionLead from '../../.vitepress/theme/SectionLead.vue'
import MemberDirectory from '../../.vitepress/theme/MemberDirectory.vue'
import { data as people } from '../../.vitepress/data/portraits.data.ts'
const count = people.filter(member => !member.sub).length
</script>

<SectionLead art="people">

# Members

SiiWay Team now has {{ count }} members (in order of joining):

</SectionLead>

> [!WARNING]
> Some contents below are only available in Chinese, you may need a translator to view them.

<MemberDirectory />
