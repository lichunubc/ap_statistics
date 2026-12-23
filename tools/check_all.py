"""Run all course checks and save a compact result index plus per-check logs."""
from pathlib import Path
import ast
import json
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
CHECKS = [
    'Unit 1/Shared/tests/check_structure.py',
    'Unit 1/Shared/tests/check_site.py',
    'Unit 1/Topic 1.1/tests/check_foundations.py',
    'Unit 1/Topic 1.2/tests/check_variables.py',
    'Unit 1/Topic 1.3/tests/check_categorical.py',
    'Unit 1/Topic 1.4/tests/check_charts.py',
    'site/tests/check_navigation.py',
    'Problem Bank/tests/check_bank.py',
    'Problem Bank/tests/check_expanded_integration.py',
    'Unit 1/Topic 1.7/tests/check_summary17.py',
    'Unit 1/Topic 1.7/tests/check_summary17_browser.py',
    'Unit 1/Topic 1.8/tests/check_box18.py',
    'Unit 1/Topic 1.8/tests/check_box18_browser.py',
    'Unit 1/Topic 1.9/tests/check_compare19.py',
    'Unit 1/Topic 1.9/tests/check_compare19_browser.py',
    'site/tests/check_student_presentation.py',
    'Unit 1/Topic 1.10/tests/check_study110.py',
    'Unit 1/Topic 1.10/tests/check_study110_browser.py',
    'Unit 1/Topic 1.11/tests/check_sampling111.py',
    'Unit 1/Topic 1.11/tests/check_sampling111_browser.py',
    'Unit 1/Topic 1.12/tests/check_bias112.py',
    'Unit 1/Topic 1.12/tests/check_bias112_browser.py',
    'Unit 1/Topic 1.13/tests/check_experiment113.py',
    'Unit 1/Topic 1.13/tests/check_experiment113_browser.py',
    'Unit 2/Topic 2.1/tests/check_cafe21.py',
    'Unit 2/Topic 2.1/tests/check_cafe21_browser.py',
    'Unit 2/Topic 2.2/tests/check_relative22.py',
    'Unit 2/Topic 2.2/tests/check_relative22_browser.py',
    'Unit 2/Topic 2.3/tests/check_sim23.py',
    'Unit 2/Topic 2.3/tests/check_sim23_browser.py',
    'Unit 2/Topic 2.4/tests/check_intro24.py',
    'Unit 2/Topic 2.4/tests/check_intro24_browser.py',
    'Unit 2/Topic 2.5/tests/check_disjoint25.py',
    'Unit 2/Topic 2.5/tests/check_disjoint25_browser.py',
    'Unit 2/Topic 2.6/tests/check_condition26.py',
    'Unit 2/Topic 2.6/tests/check_condition26_browser.py',
    'Unit 2/Topic 2.7/tests/check_event27.py',
    'Unit 2/Topic 2.7/tests/check_event27_browser.py',
    'Unit 2/Topic 2.8/tests/check_random28.py',
    'Unit 2/Topic 2.8/tests/check_random28_browser.py',
    'Unit 2/Topic 2.9/tests/check_expected29.py',
    'Unit 2/Topic 2.9/tests/check_expected29_browser.py',
    'Unit 2/Topic 2.10/tests/check_binomial210.py',
    'Unit 2/Topic 2.10/tests/check_binomial210_browser.py',
    'Unit 2/Topic 2.11/tests/check_normal211.py',
    'Unit 2/Topic 2.11/tests/check_normal211_browser.py',
    'Unit 2/Topic 2.12/tests/check_sampling212.py',
    'Unit 2/Topic 2.12/tests/check_sampling212_browser.py',
    'site/tests/check_editorial_practice.py',
    'site/tests/check_unit2_sequence.py',
    'Unit 3/Topic 3.1/tests/check_estimators31.py',
    'Unit 3/Topic 3.2/tests/check_proportions32.py',
    'site/tests/check_unit3_sequence.py',
    'Unit 3/Topic 3.3/tests/check_interval33.py',
    'Unit 3/Topic 3.4/tests/check_claims34.py',
    'site/tests/check_interval_practice.py',
    'site/tests/check_confidence_browser.py',
    'Unit 3/Topic 3.5/tests/check_setup35.py',
    'Unit 3/Topic 3.6/tests/check_pvalues36.py',
    'site/tests/check_test_practice.py',
    'site/tests/check_hypothesis_browser.py',
    'Unit 3/Topic 3.7/tests/check_test37.py',
    'Unit 3/Topic 3.8/tests/check_power38.py',
    'site/tests/check_inference_practice.py',
    'site/tests/check_decisions_browser.py',
    'Unit 3/Topic 3.9/tests/check_difference39.py',
    'Unit 3/Topic 3.10/tests/check_interval310.py',
    'site/tests/check_two_sample_practice.py',
    'site/tests/check_two_sample_browser.py',
    'Unit 3/Topic 3.11/tests/check_claims311.py',
    'Unit 3/Topic 3.12/tests/check_pooled312.py',
    'site/tests/check_claims_setup_practice.py',
    'site/tests/check_claims_setup_browser.py',
]


def main() -> int:
    qa = ROOT / 'qa'
    logs = qa / 'test-logs'
    logs.mkdir(parents=True, exist_ok=True)
    if len(CHECKS) != len(set(CHECKS)):
        print('Duplicate entries in the course test list.', file=sys.stderr)
        return 1
    results = []
    for index, check in enumerate(CHECKS, start=1):
        print(f'\nCHECK {index}/{len(CHECKS)}: {check}', flush=True)
        path = ROOT / check
        try:
            ast.parse(path.read_text(encoding='utf-8'), filename=check)
            result = subprocess.run(
                [sys.executable, str(path)], cwd=ROOT,
                capture_output=True, text=True, encoding='utf-8', errors='replace',
            )
            code = result.returncode
            output = result.stdout + result.stderr
        except (OSError, SyntaxError) as exc:
            code = 1
            output = f'{type(exc).__name__}: {exc}\n'
        log = logs / f'{index:02d}-{path.stem}.log'
        log.write_text(output, encoding='utf-8')
        print(output, end='' if output.endswith('\n') else '\n', flush=True)
        results.append({
            'check': check, 'returncode': code, 'passed': code == 0,
            'log': log.relative_to(ROOT).as_posix(),
        })
        report = {
            'source_revision': os.environ.get('GITHUB_SHA'),
            'expected_checks': len(CHECKS), 'completed_checks': len(results),
            'checks': results,
            'failed': [item['check'] for item in results if not item['passed']],
            'passed': len(results) == len(CHECKS) and all(item['passed'] for item in results),
        }
        (qa / 'test-results.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    failed = [item['check'] for item in results if not item['passed']]
    if failed:
        print('\nFailed checks:', *failed, sep='\n', file=sys.stderr)
        return 1
    print('\nAll course and new-topic tests passed.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
