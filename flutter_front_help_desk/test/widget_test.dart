import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:flutter_front_help_desk/main.dart';

void main() {
  testWidgets('TunisAirApp renders login screen when logged out', (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues({'isLoggedIn': false});
    await tester.pumpWidget(const TunisAirApp());
    await tester.pumpAndSettle();

    expect(find.text('TunisAir'), findsOneWidget);
  });
}
