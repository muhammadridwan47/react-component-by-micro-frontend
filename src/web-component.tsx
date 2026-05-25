import r2wc from '@r2wc/react-to-web-component';
import Button from './components/Button';

// Daftarkan properti yang ingin dilempar dari HTML ke React
const WebComponentButton = r2wc(Button, {
  props: { 
    text: "string",        // Memetakan atribut 'text' ke props text (string)
    initialCount: "number" // Memetakan atribut 'initial-count' ke props initialCount (number)
  }
});

if (!customElements.get('react-button')) {
  customElements.define('react-button', WebComponentButton);
}