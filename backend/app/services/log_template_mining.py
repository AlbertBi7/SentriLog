from drain3.template_miner import TemplateMiner
from drain3.template_miner_config import TemplateMinerConfig


def create_template_miner() -> TemplateMiner:
    return TemplateMiner(config=TemplateMinerConfig())
