import { Code2 } from 'lucide-react';
import Icon from '../common/Icon';
import { PROJECTS_DATA } from '../../data/projectsData';

import { technologyColor } from '../../utils/technology';
import { TECHNOLOGY_BRANDS } from '../../utils/technology';

export default function TechnologyLabel({ name, iconOnly = false }) {
    const brand = TECHNOLOGY_BRANDS[name];
    const existing = PROJECTS_DATA.flatMap(project => project.technologies).find(tech => tech.name === name);
    return <span className="catalog-technology" title={iconOnly ? name : undefined}>
        <span className="catalog-technology-logo" style={{ color: technologyColor(name) }} aria-hidden="true">
            {brand?.[0] ? <Icon icon={brand[0]} width={16} /> : existing?.icon || <Code2 size={16} />}
        </span>{!iconOnly && <span>{name}</span>}
    </span>;
}
